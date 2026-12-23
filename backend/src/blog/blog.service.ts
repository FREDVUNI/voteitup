import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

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
      include: { author: { select: { name: true } } },
    });
  }

  async getOne(authUser: AuthUser, id: number) {
    const post = await this.findOwned(authUser, id);
    if (!post.published && authUser.role !== 'SCHOOL_ADMIN') {
      throw new NotFoundException('Post not found');
    }
    return post;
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
