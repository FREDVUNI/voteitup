import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { CastVoteDto } from './dto/cast-vote.dto';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async castVote(authUser: AuthUser, pollId: number, dto: CastVoteDto) {
    const poll = await this.prisma.poll.findUnique({
      where: { id: pollId },
      include: { campaign: true, options: true },
    });
    if (!poll || poll.campaign.schoolId !== authUser.schoolId) {
      throw new NotFoundException('Poll not found');
    }
    if (poll.campaign.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Voting is only open while the campaign is active',
      );
    }
    const option = poll.options.find((o) => o.id === dto.optionId);
    if (!option) {
      throw new BadRequestException('That option does not belong to this poll');
    }

    try {
      return await this.prisma.vote.create({
        data: {
          pollId,
          optionId: dto.optionId,
          voterId: authUser.sub,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('You have already voted in this poll');
      }
      throw error;
    }
  }
}
