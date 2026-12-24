import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AnalyticsService } from './analytics.service';

@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get()
  getPlatformStats() {
    return this.analyticsService.getPlatformStats();
  }

  @Get('revenue')
  getRevenueReport() {
    return this.analyticsService.getRevenueReport();
  }

  @Get('growth')
  getGrowthReport(
    @Query('days', new DefaultValuePipe(14), ParseIntPipe) days: number,
  ) {
    return this.analyticsService.getGrowthReport(days);
  }

  @Get('campaigns')
  listAllCampaigns() {
    return this.analyticsService.listAllCampaigns();
  }
}
