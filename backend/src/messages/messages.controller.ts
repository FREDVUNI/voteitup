import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';
import { join } from 'path';
import { mkdirSync } from 'fs';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PlanFeatureGuard } from '../common/guards/plan-feature.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequiresFeature } from '../common/decorators/requires-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  extensionForImageMime,
} from '../common/utils/image-upload';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';

const ATTACHMENT_DIR = join(process.cwd(), 'uploads', 'messages');

@Controller('messages')
@UseGuards(JwtAuthGuard, PlanFeatureGuard)
@RequiresFeature('messaging')
export class MessagesController {
  constructor(
    private messagesService: MessagesService,
    private configService: ConfigService,
  ) {}

  @Post('attachments')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(ATTACHMENT_DIR, { recursive: true });
          cb(null, ATTACHMENT_DIR);
        },
        filename: (_req, file, cb) => {
          cb(null, `${randomUUID()}${extensionForImageMime(file.mimetype)}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.test(file.mimetype)) {
          cb(new BadRequestException('Only image files are allowed'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadAttachment(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const origin =
      this.configService.get<string>('API_ORIGIN') ?? 'http://localhost:4000';
    return { url: `${origin}/uploads/messages/${file.filename}` };
  }

  @Get('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  getMyConversation(@CurrentUser() user: AuthUser) {
    return this.messagesService.getMyMessages(user);
  }

  @Post('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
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
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  sendToConversation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendToConversation(user, id, dto);
  }

  @Get('directory')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  listDirectory(@CurrentUser() user: AuthUser) {
    return this.messagesService.listDirectory(user);
  }

  @Get('direct')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  listDirectConversations(@CurrentUser() user: AuthUser) {
    return this.messagesService.listDirectConversations(user);
  }

  @Get('direct/:otherUserId')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  getDirectMessages(
    @CurrentUser() user: AuthUser,
    @Param('otherUserId', ParseIntPipe) otherUserId: number,
  ) {
    return this.messagesService.getDirectMessages(user, otherUserId);
  }

  @Post('direct/:otherUserId')
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  sendDirectMessage(
    @CurrentUser() user: AuthUser,
    @Param('otherUserId', ParseIntPipe) otherUserId: number,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendDirectMessage(user, otherUserId, dto);
  }

  @Get('unread-count')
  getUnreadCount(@CurrentUser() user: AuthUser) {
    return this.messagesService.getUnreadCount(user);
  }
}
