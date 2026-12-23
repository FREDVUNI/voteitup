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
import { UsersService } from './users.service';
import { CreateVoterDto } from './dto/create-voter.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminResetPasswordDto } from './dto/admin-reset-password.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  listAll() {
    return this.usersService.listAll();
  }

  @Get('mentionable')
  listMentionable(@CurrentUser() user: AuthUser) {
    return this.usersService.listMentionable(user);
  }

  @Get('voters')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  listVoters(@CurrentUser() user: AuthUser) {
    return this.usersService.listVoters(user);
  }

  @Post('voters')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  createVoter(@CurrentUser() user: AuthUser, @Body() dto: CreateVoterDto) {
    return this.usersService.createVoter(user, dto);
  }

  @Delete('voters/:id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  removeVoter(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.removeVoter(user, id);
  }

  @Patch('me/password')
  changeOwnPassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changeOwnPassword(user, dto);
  }

  @Patch('voters/:id/password')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  resetVoterPassword(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminResetPasswordDto,
  ) {
    return this.usersService.resetVoterPassword(user, id, dto);
  }

  @Patch('admins/:id/password')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  resetSchoolAdminPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminResetPasswordDto,
  ) {
    return this.usersService.resetSchoolAdminPassword(id, dto);
  }
}
