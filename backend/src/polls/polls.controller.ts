import {
  Body,
  Controller,
  Get,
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
import { PollsService } from './polls.service';
import { CreatePollDto } from './dto/create-poll.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class PollsController {
  constructor(private pollsService: PollsService) {}

  @Post('campaigns/:campaignId/polls')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  createForCampaign(
    @CurrentUser() user: AuthUser,
    @Param('campaignId', ParseIntPipe) campaignId: number,
    @Body() dto: CreatePollDto,
  ) {
    return this.pollsService.createForCampaign(user, campaignId, dto);
  }

  @Get('polls')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  list(@CurrentUser() user: AuthUser) {
    return this.pollsService.listForSchool(user);
  }

  @Get('polls/:id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.pollsService.getOne(user, id);
  }

  @Get('polls/:id/results')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getResults(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pollsService.getResults(user, id);
  }
}
