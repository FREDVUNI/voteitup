import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

const REMINDER_WINDOW_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

@Injectable()
export class SubscriptionRemindersService {
  private readonly logger = new Logger(SubscriptionRemindersService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async checkExpiringSchools() {
    await this.sendEndingSoonReminders();
    await this.sendExpiredNotifications();
  }

  private async sendEndingSoonReminders() {
    const now = new Date();
    const windowEnd = new Date(now.getTime() + REMINDER_WINDOW_MS);

    const schools = await this.prisma.school.findMany({
      where: {
        subscriptionStatus: { in: ['TRIALING', 'COMPLIMENTARY'] },
        expiresAt: { gte: now, lte: windowEnd },
        trialReminderSentAt: null,
      },
      include: {
        plan: true,
        users: { where: { role: 'SCHOOL_ADMIN' } },
      },
    });

    for (const school of schools) {
      await Promise.all(
        school.users.map((admin) =>
          this.mailService.sendTrialEndingSoon(
            admin.email,
            school.plan.name,
            school.expiresAt!,
          ),
        ),
      );
      await this.prisma.school.update({
        where: { id: school.id },
        data: { trialReminderSentAt: now },
      });
      this.logger.log(
        `Sent trial-ending-soon reminder for school ${school.id} (${school.name})`,
      );
    }
  }

  private async sendExpiredNotifications() {
    const now = new Date();

    const schools = await this.prisma.school.findMany({
      where: {
        subscriptionStatus: { in: ['TRIALING', 'COMPLIMENTARY'] },
        expiresAt: { lt: now },
        trialExpiredNotifiedAt: null,
      },
      include: {
        users: { where: { role: 'SCHOOL_ADMIN' } },
      },
    });

    for (const school of schools) {
      await Promise.all(
        school.users.map((admin) =>
          this.mailService.sendTrialExpired(admin.email),
        ),
      );
      await this.prisma.school.update({
        where: { id: school.id },
        data: { trialExpiredNotifiedAt: now },
      });
      this.logger.log(
        `Sent trial-expired notification for school ${school.id} (${school.name})`,
      );
    }
  }
}
