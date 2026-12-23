import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { SchoolsService } from './schools.service';

@Controller('schools')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SCHOOL_ADMIN')
export class SchoolsController {
  constructor(private schoolsService: SchoolsService) {}

  @Get('join-code')
  getJoinCode(@CurrentUser() user: AuthUser) {
    return this.schoolsService.getJoinCode(user);
  }

  @Post('join-code/regenerate')
  regenerateJoinCode(@CurrentUser() user: AuthUser) {
    return this.schoolsService.regenerateJoinCode(user);
  }
}
