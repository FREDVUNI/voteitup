import {
  Body,
  Controller,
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
import { SuperAdminService } from './super-admin.service';
import { CreateSchoolDto } from './dto/create-school.dto';
import { UpdateSchoolSubscriptionDto } from './dto/update-school-subscription.dto';

@Controller('super-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class SuperAdminController {
  constructor(private superAdminService: SuperAdminService) {}

  @Get('schools')
  listSchools() {
    return this.superAdminService.listSchools();
  }

  @Post('schools')
  createSchool(@Body() dto: CreateSchoolDto) {
    return this.superAdminService.createSchool(dto);
  }

  @Patch('schools/:id')
  updateSchoolSubscription(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSchoolSubscriptionDto,
  ) {
    return this.superAdminService.updateSchoolSubscription(id, dto);
  }

  @Get('contact-messages')
  listContactMessages() {
    return this.superAdminService.listContactMessages();
  }

  @Patch('contact-messages/:id/read')
  markContactMessageRead(@Param('id', ParseIntPipe) id: number) {
    return this.superAdminService.markContactMessageRead(id);
  }
}
