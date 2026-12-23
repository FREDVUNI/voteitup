import { Body, Controller, Post } from '@nestjs/common';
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
