import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { VotesService } from './votes.service';
import { CastVoteDto } from './dto/cast-vote.dto';

@Controller('polls')
@UseGuards(JwtAuthGuard)
export class VotesController {
  constructor(private votesService: VotesService) {}

  @Post(':pollId/vote')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  castVote(
    @CurrentUser() user: AuthUser,
    @Param('pollId', ParseIntPipe) pollId: number,
    @Body() dto: CastVoteDto,
  ) {
    return this.votesService.castVote(user, pollId, dto);
  }
}
