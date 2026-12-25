import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { PollsModule } from './polls/polls.module';
import { VotesModule } from './votes/votes.module';
import { BlogModule } from './blog/blog.module';
import { ContactModule } from './contact/contact.module';
import { PlansModule } from './plans/plans.module';
import { MessagesModule } from './messages/messages.module';
import { SchoolsModule } from './schools/schools.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SupportModule } from './support/support.module';
import { AnnouncementsModule } from './announcements/announcements.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    CampaignsModule,
    PollsModule,
    VotesModule,
    BlogModule,
    ContactModule,
    PlansModule,
    MessagesModule,
    SchoolsModule,
    SuperAdminModule,
    AnalyticsModule,
    SupportModule,
    AnnouncementsModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
