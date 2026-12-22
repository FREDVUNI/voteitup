import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { VotesService } from './votes.service';
import { CastVoteDto } from './dto/cast-vote.dto';

@Controller('polls')
@UseGuards(JwtAuthGuard)
export class VotesController {
  constructor(private votesService: VotesService) {}

  @Post(':pollId/vote')
  castVote(
    @CurrentUser() user: AuthUser,
    @Param('pollId', ParseIntPipe) pollId: number,
    @Body() dto: CastVoteDto,
  ) {
    return this.votesService.castVote(user, pollId, dto);
  }
}
