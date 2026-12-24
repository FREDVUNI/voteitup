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
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  extensionForImageMime,
} from '../common/utils/image-upload';
import { SupportService } from './support.service';
import { SendMessageDto } from '../messages/dto/send-message.dto';

const ATTACHMENT_DIR = join(process.cwd(), 'uploads', 'support');

@Controller('support')
@UseGuards(JwtAuthGuard)
export class SupportController {
  constructor(
    private supportService: SupportService,
    private configService: ConfigService,
  ) {}

  @Post('attachments')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'SUPER_ADMIN')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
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
    return { url: `${origin}/uploads/support/${file.filename}` };
  }

  @Get('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  getMyConversation(@CurrentUser() user: AuthUser) {
    return this.supportService.getMyMessages(user);
  }

  @Post('my-conversation')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  sendMyMessage(@CurrentUser() user: AuthUser, @Body() dto: SendMessageDto) {
    return this.supportService.sendMyMessage(user, dto);
  }

  @Get('conversations')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  listConversations() {
    return this.supportService.listConversations();
  }

  @Get('conversations/:id')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  getConversation(@Param('id', ParseIntPipe) id: number) {
    return this.supportService.getConversation(id);
  }

  @Post('conversations/:id')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  sendToConversation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SendMessageDto,
  ) {
    return this.supportService.sendToConversation(user, id, dto);
  }

  @Get('unread-count')
  getUnreadCount(@CurrentUser() user: AuthUser) {
    return this.supportService.getUnreadCount(user);
  }
}
