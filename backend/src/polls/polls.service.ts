import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CreatePollDto } from './dto/create-poll.dto';

@Injectable()
export class PollsService {
  constructor(private prisma: PrismaService) {}

  async createForCampaign(
    authUser: AuthUser,
    campaignId: number,
    dto: CreatePollDto,
  ) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign || campaign.schoolId !== authUser.schoolId) {
      throw new NotFoundException('Campaign not found');
    }

    return this.prisma.poll.create({
      data: {
        question: dto.question,
        campaignId,
        options: {
          create: dto.options.map((label) => ({ label })),
        },
      },
      include: { options: true },
    });
  }

  async listForSchool(authUser: AuthUser) {
    return this.prisma.poll.findMany({
      where: { campaign: { schoolId: authUser.schoolId } },
      orderBy: { createdAt: 'desc' },
      include: {
        campaign: {
          select: { id: true, slug: true, title: true, status: true },
        },
        options: { include: { _count: { select: { votes: true } } } },
      },
    });
  }

  async getOne(authUser: AuthUser, id: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id },
      include: {
        campaign: {
          select: {
            id: true,
            slug: true,
            title: true,
            status: true,
            schoolId: true,
          },
        },
        options: { include: { _count: { select: { votes: true } } } },
      },
    });
    if (!poll || poll.campaign.schoolId !== authUser.schoolId) {
      throw new NotFoundException('Poll not found');
    }
    return poll;
  }

  async getResults(authUser: AuthUser, id: number) {
    const poll = await this.prisma.poll.findUnique({
      where: { id },
      include: {
        campaign: { select: { schoolId: true } },
        options: { include: { _count: { select: { votes: true } } } },
      },
    });
    if (!poll || poll.campaign.schoolId !== authUser.schoolId) {
      throw new NotFoundException('Poll not found');
    }

    const totalVotes = poll.options.reduce(
      (sum, option) => sum + option._count.votes,
      0,
    );

    return {
      pollId: poll.id,
      question: poll.question,
      totalVotes,
      options: poll.options.map((option) => ({
        id: option.id,
        label: option.label,
        votes: option._count.votes,
        percentage:
          totalVotes === 0
            ? 0
            : Math.round((option._count.votes / totalVotes) * 1000) / 10,
      })),
    };
  }
}
