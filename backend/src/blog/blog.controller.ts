import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
import { BlogService } from './blog.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ToggleReactionDto } from './dto/toggle-reaction.dto';

const COVER_IMAGE_DIR = join(process.cwd(), 'uploads', 'blog');
const COMMENT_ATTACHMENT_DIR = join(process.cwd(), 'uploads', 'comments');

@Controller('blog')
@UseGuards(JwtAuthGuard, PlanFeatureGuard)
@RequiresFeature('blog')
export class BlogController {
  constructor(
    private blogService: BlogService,
    private configService: ConfigService,
  ) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  list(
    @CurrentUser() user: AuthUser,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('q') search?: string,
  ) {
    return this.blogService.list(
      user,
      page ? parseInt(page, 10) : undefined,
      pageSize ? parseInt(pageSize, 10) : undefined,
      search,
    );
  }

  @Get('slug/:slug')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getBySlug(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.blogService.getBySlug(user, slug);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  getOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.blogService.getOne(user, id);
  }

  @Get(':id/comments')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  listComments(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.blogService.listComments(user, id);
  }

  @Post(':id/comments')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  createComment(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.blogService.createComment(user, id, dto);
  }

  @Delete(':id/comments/:commentId')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  removeComment(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('commentId', ParseIntPipe) commentId: number,
  ) {
    return this.blogService.removeComment(user, id, commentId);
  }

  @Post(':id/comments/:commentId/reactions')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  toggleReaction(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('commentId', ParseIntPipe) commentId: number,
    @Body() dto: ToggleReactionDto,
  ) {
    return this.blogService.toggleReaction(user, id, commentId, dto);
  }

  @Post('comment-attachments')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN', 'VOTER')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(COMMENT_ATTACHMENT_DIR, { recursive: true });
          cb(null, COMMENT_ATTACHMENT_DIR);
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
  uploadCommentAttachment(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const origin =
      this.configService.get<string>('API_ORIGIN') ?? 'http://localhost:4000';
    return { url: `${origin}/uploads/comments/${file.filename}` };
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePostDto) {
    return this.blogService.create(user, dto);
  }

  @Post('cover-image')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(COVER_IMAGE_DIR, { recursive: true });
          cb(null, COVER_IMAGE_DIR);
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
  uploadCoverImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const origin =
      this.configService.get<string>('API_ORIGIN') ?? 'http://localhost:4000';
    return { url: `${origin}/uploads/blog/${file.filename}` };
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto,
  ) {
    return this.blogService.update(user, id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('SCHOOL_ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.blogService.remove(user, id);
  }
}
