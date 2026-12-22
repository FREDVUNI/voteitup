import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { UsersService } from './users.service';
import { CreateVoterDto } from './dto/create-voter.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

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

  @Patch('me/password')
  changeOwnPassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changeOwnPassword(user, dto);
  }
}
