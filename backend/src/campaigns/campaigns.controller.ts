import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Controller('campaigns')
@UseGuards(JwtAuthGuard)
export class CampaignsController {
  constructor(private campaignsService: CampaignsService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  list(@CurrentUser() user: AuthUser) {
    return this.campaignsService.list(user);
  }

  @Get('slug/:slug')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getBySlug(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.campaignsService.getBySlug(user, slug);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.campaignsService.getOne(user, id);
  }

  @Get(':id/participation')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  getParticipation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.campaignsService.getParticipationOverlap(user, id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateCampaignDto) {
    return this.campaignsService.create(user, dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.campaignsService.update(user, id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.campaignsService.remove(user, id);
  }
}
