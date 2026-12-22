import { Body, Controller, Post } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';

@Controller('contact')
export class ContactController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async create(@Body() dto: CreateContactMessageDto) {
    await this.prisma.contactMessage.create({ data: dto });
    return { success: true };
  }
}
