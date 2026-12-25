import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Announcement } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

function canManage(announcement: Announcement, authUser: AuthUser): boolean {
  if (announcement.scope === 'PLATFORM') {
    return authUser.role === 'SUPER_ADMIN';
  }
  return (
    authUser.role === 'SCHOOL_ADMIN' &&
    announcement.schoolId === authUser.schoolId
  );
}

@Injectable()
export class AnnouncementsService {
  constructor(private prisma: PrismaService) {}

  async listForUser(authUser: AuthUser) {
    const where =
      authUser.role === 'SUPER_ADMIN'
        ? { scope: 'PLATFORM' as const }
        : {
            OR: [
              { scope: 'PLATFORM' as const },
              { scope: 'SCHOOL' as const, schoolId: authUser.schoolId ?? -1 },
            ],
          };

    const items = await this.prisma.announcement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { name: true } },
        dismissals: { where: { userId: authUser.sub }, select: { id: true } },
      },
    });

    return items.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      scope: item.scope,
      createdAt: item.createdAt,
      authorName: item.author.name,
      isMine: item.authorId === authUser.sub,
      canManage: canManage(item, authUser),
      isDismissed: item.dismissals.length > 0,
    }));
  }

  async create(authUser: AuthUser, dto: CreateAnnouncementDto) {
    const scope = authUser.role === 'SUPER_ADMIN' ? 'PLATFORM' : 'SCHOOL';
    return this.prisma.announcement.create({
      data: {
        title: dto.title,
        body: dto.body,
        scope,
        schoolId: scope === 'SCHOOL' ? authUser.schoolId : null,
        authorId: authUser.sub,
      },
    });
  }

  async remove(authUser: AuthUser, id: number) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });
    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }
    if (!canManage(announcement, authUser)) {
      throw new ForbiddenException('You cannot manage this announcement');
    }
    await this.prisma.announcement.delete({ where: { id } });
    return { success: true };
  }

  async dismiss(authUser: AuthUser, id: number) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });
    if (!announcement) {
      throw new NotFoundException('Announcement not found');
    }
    const visible =
      announcement.scope === 'PLATFORM' ||
      announcement.schoolId === authUser.schoolId;
    if (!visible) {
      throw new ForbiddenException('This announcement is not visible to you');
    }
    await this.prisma.announcementDismissal.upsert({
      where: {
        announcementId_userId: { announcementId: id, userId: authUser.sub },
      },
      create: { announcementId: id, userId: authUser.sub },
      update: {},
    });
    return { success: true };
  }
}
