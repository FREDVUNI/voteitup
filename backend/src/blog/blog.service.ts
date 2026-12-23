import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'post'
  );
}

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async list(authUser: AuthUser) {
    const isAdmin = authUser.role === 'SCHOOL_ADMIN';
    return this.prisma.blogPost.findMany({
      where: {
        schoolId: authUser.schoolId,
        ...(isAdmin ? {} : { published: true }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { name: true } },
        _count: { select: { comments: true } },
      },
    });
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
    return this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: { author: { select: { id: true, name: true, role: true } } },
    });
  }

  async createComment(
    authUser: AuthUser,
    postId: number,
    dto: CreateCommentDto,
  ) {
    await this.getOne(authUser, postId);
    return this.prisma.comment.create({
      data: {
        content: dto.content,
        postId,
        authorId: authUser.sub,
      },
      include: { author: { select: { id: true, name: true, role: true } } },
    });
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
