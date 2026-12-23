import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { slugify } from '../common/utils/slugify';
import { resolveEffectivePlan } from '../common/utils/effective-plan';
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

  async getBySlug(authUser: AuthUser, slug: string) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { slug, schoolId: authUser.schoolId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    return this.getOne(authUser, campaign.id);
  }

  async create(authUser: AuthUser, dto: CreateCampaignDto) {
    const baseSlug = slugify(dto.title);
    let slug = baseSlug;
    let suffix = 1;
    while (
      await this.prisma.campaign.findUnique({
        where: { schoolId_slug: { schoolId: authUser.schoolId, slug } },
      })
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    if (dto.status === 'ACTIVE') {
      await this.assertCanActivate(authUser.schoolId!);
    }

    return this.prisma.campaign.create({
      data: {
        title: dto.title,
        slug,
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
    const campaign = await this.assertOwnedByCaller(authUser, id);
    if (dto.status === 'ACTIVE' && campaign.status !== 'ACTIVE') {
      await this.assertCanActivate(authUser.schoolId!, id);
    }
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

  /**
   * Voter participation overlap between a campaign's first two polls, as
   * aggregate counts only — never which voter chose which option, to keep
   * the ballot secret.
   */
  async getParticipationOverlap(authUser: AuthUser, id: number) {
    const campaign = await this.assertOwnedByCaller(authUser, id);
    const polls = await this.prisma.poll.findMany({
      where: { campaignId: campaign.id },
      orderBy: { createdAt: 'asc' },
      take: 2,
      select: { id: true, question: true },
    });
    if (polls.length < 2) {
      return null;
    }
    const [pollA, pollB] = polls;
    const votes = await this.prisma.vote.findMany({
      where: { pollId: { in: [pollA.id, pollB.id] } },
      select: { pollId: true, voterId: true },
    });
    const votersA = new Set(
      votes.filter((v) => v.pollId === pollA.id).map((v) => v.voterId),
    );
    const votersB = new Set(
      votes.filter((v) => v.pollId === pollB.id).map((v) => v.voterId),
    );
    let both = 0;
    for (const voterId of votersA) {
      if (votersB.has(voterId)) both++;
    }
    return {
      pollA: pollA.question,
      pollB: pollB.question,
      onlyA: votersA.size - both,
      onlyB: votersB.size - both,
      both,
    };
  }

  private async assertCanActivate(
    schoolId: number,
    excludeCampaignId?: number,
  ) {
    const school = await this.prisma.school.findUniqueOrThrow({
      where: { id: schoolId },
      include: { plan: true },
    });
    const effectivePlan = await resolveEffectivePlan(this.prisma, school);
    if (effectivePlan.maxActiveCampaigns === null) {
      return;
    }
    const activeCount = await this.prisma.campaign.count({
      where: {
        schoolId,
        status: 'ACTIVE',
        ...(excludeCampaignId ? { id: { not: excludeCampaignId } } : {}),
      },
    });
    if (activeCount >= effectivePlan.maxActiveCampaigns) {
      throw new BadRequestException(
        `Your plan allows up to ${effectivePlan.maxActiveCampaigns} active campaign${effectivePlan.maxActiveCampaigns === 1 ? '' : 's'} at once.`,
      );
    }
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
