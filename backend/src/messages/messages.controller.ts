import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Get('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  getMyConversation(@CurrentUser() user: AuthUser) {
    return this.messagesService.getMyMessages(user);
  }

  @Post('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  sendMyMessage(@CurrentUser() user: AuthUser, @Body() dto: SendMessageDto) {
    return this.messagesService.sendMyMessage(user, dto);
  }

  @Get('conversations')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  listConversations(@CurrentUser() user: AuthUser) {
    return this.messagesService.listConversations(user);
  }

  @Get('conversations/:id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  getConversation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.messagesService.getConversationMessages(user, id);
  }

  @Post('conversations/:id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  sendToConversation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendToConversation(user, id, dto);
  }
}
