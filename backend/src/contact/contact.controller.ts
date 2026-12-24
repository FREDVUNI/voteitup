import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';

@Controller('contact')
export class ContactController {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async create(@Body() dto: CreateContactMessageDto) {
    const created = await this.prisma.contactMessage.create({ data: dto });

    const superAdmins = await this.prisma.user.findMany({
      where: { role: 'SUPER_ADMIN' },
      select: { email: true },
    });
    await Promise.all(
      superAdmins.map((admin) =>
        this.mailService.sendContactNotification(admin.email, created),
      ),
    );

    return { success: true };
  }
}
