import { Module } from '@nestjs/common';
import { SuperAdminController } from './super-admin.controller';
import { SuperAdminService } from './super-admin.service';
import { SubscriptionRemindersService } from './subscription-reminders.service';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [MailModule],
  controllers: [SuperAdminController],
  providers: [SuperAdminService, SubscriptionRemindersService],
})
export class SuperAdminModule {}
