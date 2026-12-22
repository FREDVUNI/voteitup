import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(private prisma: PrismaService) {}

  async list(authUser: AuthUser) {
    return this.prisma.campaign.findMany({
      where: { schoolId: authUser.schoolId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { polls: true } } },
    });
  }

  async getOne(authUser: AuthUser, id: number) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        polls: {
          include: {
            options: { include: { _count: { select: { votes: true } } } },
            votes: {
              where: { voterId: authUser.sub },
              select: { optionId: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!campaign || campaign.schoolId !== authUser.schoolId) {
      throw new NotFoundException('Campaign not found');
    }
    return {
      ...campaign,
      polls: campaign.polls.map(({ votes, ...poll }) => ({
        ...poll,
        myVoteOptionId: votes[0]?.optionId ?? null,
      })),
    };
  }

  async create(authUser: AuthUser, dto: CreateCampaignDto) {
    return this.prisma.campaign.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status ?? 'DRAFT',
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
        schoolId: authUser.schoolId,
        createdById: authUser.sub,
      },
    });
  }

  async update(authUser: AuthUser, id: number, dto: UpdateCampaignDto) {
    await this.assertOwnedByCaller(authUser, id);
    return this.prisma.campaign.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
      },
    });
  }

  async remove(authUser: AuthUser, id: number) {
    await this.assertOwnedByCaller(authUser, id);
    await this.prisma.campaign.delete({ where: { id } });
    return { success: true };
  }

  private async assertOwnedByCaller(authUser: AuthUser, id: number) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    if (campaign.schoolId !== authUser.schoolId) {
      throw new ForbiddenException('This campaign belongs to another school');
    }
    return campaign;
  }
}
