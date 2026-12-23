import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { slugify } from '../common/utils/slugify';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ToggleReactionDto } from './dto/toggle-reaction.dto';

const DEFAULT_PAGE_SIZE = 6;

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async list(
    authUser: AuthUser,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    search?: string,
  ) {
    const isAdmin = authUser.role === 'SCHOOL_ADMIN';
    const safePage = Math.max(1, page);
    const safePageSize = Math.min(50, Math.max(1, pageSize));
    const trimmedSearch = search?.trim();
    const where = {
      schoolId: authUser.schoolId,
      ...(isAdmin ? {} : { published: true }),
      ...(trimmedSearch
        ? {
            OR: [
              {
                title: {
                  contains: trimmedSearch,
                  mode: 'insensitive' as const,
                },
              },
              {
                excerpt: {
                  contains: trimmedSearch,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safePageSize,
        take: safePageSize,
        include: {
          author: { select: { name: true } },
          _count: { select: { comments: true } },
        },
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return { items, total, page: safePage, pageSize: safePageSize };
  }

  async getOne(authUser: AuthUser, id: number) {
    const post = await this.findOwned(authUser, id);
    if (!post.published && authUser.role !== 'SCHOOL_ADMIN') {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async getBySlug(authUser: AuthUser, slug: string) {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, schoolId: authUser.schoolId },
      include: {
        author: { select: { name: true } },
        _count: { select: { comments: true } },
      },
    });
    if (!post || (!post.published && authUser.role !== 'SCHOOL_ADMIN')) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async listComments(authUser: AuthUser, postId: number) {
    await this.getOne(authUser, postId);
    const comments = await this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: { id: true, name: true, role: true } },
        reactions: { select: { emoji: true, userId: true } },
      },
    });
    return comments.map((comment) =>
      this.withReactionSummary(comment, authUser.sub),
    );
  }

  async createComment(
    authUser: AuthUser,
    postId: number,
    dto: CreateCommentDto,
  ) {
    await this.getOne(authUser, postId);
    this.assertHasContent(dto);
    const comment = await this.prisma.comment.create({
      data: {
        content: dto.content,
        attachmentUrl: dto.attachmentUrl,
        postId,
        authorId: authUser.sub,
      },
      include: {
        author: { select: { id: true, name: true, role: true } },
        reactions: { select: { emoji: true, userId: true } },
      },
    });
    return this.withReactionSummary(comment, authUser.sub);
  }

  async toggleReaction(
    authUser: AuthUser,
    postId: number,
    commentId: number,
    dto: ToggleReactionDto,
  ) {
    await this.getOne(authUser, postId);
    const comment = await this.prisma.comment.findFirst({
      where: { id: commentId, postId },
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const existing = await this.prisma.commentReaction.findUnique({
      where: {
        commentId_userId_emoji: {
          commentId,
          userId: authUser.sub,
          emoji: dto.emoji,
        },
      },
    });

    if (existing) {
      await this.prisma.commentReaction.delete({ where: { id: existing.id } });
    } else {
      await this.prisma.commentReaction.create({
        data: { commentId, userId: authUser.sub, emoji: dto.emoji },
      });
    }

    const reactions = await this.prisma.commentReaction.findMany({
      where: { commentId },
      select: { emoji: true, userId: true },
    });
    return this.summarizeReactions(reactions, authUser.sub);
  }

  private assertHasContent(dto: CreateCommentDto) {
    if (!dto.content?.trim() && !dto.attachmentUrl) {
      throw new BadRequestException('Comment must have text or an attachment');
    }
  }

  private summarizeReactions(
    reactions: { emoji: string; userId: number }[],
    viewerId: number,
  ) {
    const byEmoji = new Map<string, { count: number; reactedByMe: boolean }>();
    for (const reaction of reactions) {
      const entry = byEmoji.get(reaction.emoji) ?? {
        count: 0,
        reactedByMe: false,
      };
      entry.count += 1;
      if (reaction.userId === viewerId) {
        entry.reactedByMe = true;
      }
      byEmoji.set(reaction.emoji, entry);
    }
    return Array.from(byEmoji.entries()).map(([emoji, summary]) => ({
      emoji,
      ...summary,
    }));
  }

  private withReactionSummary<
    T extends { reactions: { emoji: string; userId: number }[] },
  >(comment: T, viewerId: number) {
    const { reactions, ...rest } = comment;
    return { ...rest, reactions: this.summarizeReactions(reactions, viewerId) };
  }

  async removeComment(authUser: AuthUser, postId: number, commentId: number) {
    await this.getOne(authUser, postId);
    const comment = await this.prisma.comment.findFirst({
      where: { id: commentId, postId },
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    if (comment.authorId !== authUser.sub && authUser.role !== 'SCHOOL_ADMIN') {
      throw new ForbiddenException('You can only delete your own comments');
    }
    await this.prisma.comment.delete({ where: { id: commentId } });
    return { success: true };
  }

  async create(authUser: AuthUser, dto: CreatePostDto) {
    const baseSlug = slugify(dto.title);
    let slug = baseSlug;
    let suffix = 1;
    while (
      await this.prisma.blogPost.findUnique({
        where: { schoolId_slug: { schoolId: authUser.schoolId, slug } },
      })
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    return this.prisma.blogPost.create({
      data: {
        title: dto.title,
        excerpt: dto.excerpt,
        content: dto.content,
        coverImageUrl: dto.coverImageUrl,
        published: dto.published ?? false,
        slug,
        schoolId: authUser.schoolId,
        authorId: authUser.sub,
      },
    });
  }

  async update(authUser: AuthUser, id: number, dto: UpdatePostDto) {
    await this.findOwned(authUser, id);
    return this.prisma.blogPost.update({
      where: { id },
      data: {
        title: dto.title,
        excerpt: dto.excerpt,
        content: dto.content,
        coverImageUrl: dto.coverImageUrl,
        published: dto.published,
      },
    });
  }

  async remove(authUser: AuthUser, id: number) {
    await this.findOwned(authUser, id);
    await this.prisma.blogPost.delete({ where: { id } });
    return { success: true };
  }

  private async findOwned(authUser: AuthUser, id: number) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
      include: { author: { select: { name: true } } },
    });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    if (post.schoolId !== authUser.schoolId) {
      throw new ForbiddenException('This post belongs to another school');
    }
    return post;
  }
}
