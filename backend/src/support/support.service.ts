import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AuthUser } from '../common/types/auth-user';
import { SendMessageDto } from '../messages/dto/send-message.dto';

const senderSelect = {
  select: { id: true, name: true, role: true },
} as const;

@Injectable()
export class SupportService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  private assertHasContent(dto: SendMessageDto) {
    if (!dto.body?.trim() && !dto.attachmentUrl) {
      throw new BadRequestException('Message must have text or an attachment');
    }
  }

  private async getOrCreateMyConversation(authUser: AuthUser) {
    const schoolId = authUser.schoolId!;
    const existing = await this.prisma.supportConversation.findUnique({
      where: { schoolId },
    });
    if (existing) return existing;
    return this.prisma.supportConversation.create({ data: { schoolId } });
  }

  async getMyMessages(authUser: AuthUser) {
    const conversation = await this.getOrCreateMyConversation(authUser);
    const messages = await this.prisma.supportMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      include: { sender: senderSelect },
    });
    await this.prisma.supportMessage.updateMany({
      where: {
        conversationId: conversation.id,
        readAt: null,
        sender: { role: 'SUPER_ADMIN' },
      },
      data: { readAt: new Date() },
    });
    return { conversationId: conversation.id, messages };
  }

  async sendMyMessage(authUser: AuthUser, dto: SendMessageDto) {
    this.assertHasContent(dto);
    const conversation = await this.getOrCreateMyConversation(authUser);
    const message = await this.prisma.supportMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: authUser.sub,
        body: dto.body,
        attachmentUrl: dto.attachmentUrl,
      },
      include: { sender: senderSelect },
    });
    await this.prisma.supportConversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    const school = await this.prisma.school.findUniqueOrThrow({
      where: { id: authUser.schoolId! },
      select: { name: true },
    });
    const superAdmins = await this.prisma.user.findMany({
      where: { role: 'SUPER_ADMIN' },
      select: { email: true },
    });
    await Promise.all(
      superAdmins.map((admin) =>
        this.mailService.sendSupportMessageNotification(
          admin.email,
          school.name,
          dto.body ?? null,
        ),
      ),
    );

    return message;
  }

  async listConversations() {
    const conversations = await this.prisma.supportConversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        school: { select: { id: true, name: true, slug: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { sender: senderSelect },
        },
      },
    });

    const conversationIds = conversations.map((c) => c.id);
    const unreadRows = conversationIds.length
      ? await this.prisma.supportMessage.groupBy({
          by: ['conversationId'],
          where: {
            conversationId: { in: conversationIds },
            readAt: null,
            sender: { role: 'SCHOOL_ADMIN' },
          },
          _count: { _all: true },
        })
      : [];
    const unreadByConversation = new Map(
      unreadRows.map((row) => [row.conversationId, row._count._all]),
    );

    return conversations.map((c) => ({
      id: c.id,
      school: c.school,
      updatedAt: c.updatedAt,
      lastMessage: c.messages[0] ?? null,
      unreadCount: unreadByConversation.get(c.id) ?? 0,
    }));
  }

  async getConversation(conversationId: number) {
    const conversation = await this.prisma.supportConversation.findUnique({
      where: { id: conversationId },
      include: { school: { select: { id: true, name: true, slug: true } } },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const messages = await this.prisma.supportMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: { sender: senderSelect },
    });

    await this.prisma.supportMessage.updateMany({
      where: {
        conversationId,
        readAt: null,
        sender: { role: 'SCHOOL_ADMIN' },
      },
      data: { readAt: new Date() },
    });

    return { conversation, messages };
  }

  async sendToConversation(
    authUser: AuthUser,
    conversationId: number,
    dto: SendMessageDto,
  ) {
    this.assertHasContent(dto);
    const conversation = await this.prisma.supportConversation.findUnique({
      where: { id: conversationId },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const message = await this.prisma.supportMessage.create({
      data: {
        conversationId,
        senderId: authUser.sub,
        body: dto.body,
        attachmentUrl: dto.attachmentUrl,
      },
      include: { sender: senderSelect },
    });
    await this.prisma.supportConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    const schoolAdmins = await this.prisma.user.findMany({
      where: { schoolId: conversation.schoolId, role: 'SCHOOL_ADMIN' },
      select: { email: true },
    });
    await Promise.all(
      schoolAdmins.map((admin) =>
        this.mailService.sendSupportReplyNotification(
          admin.email,
          dto.body ?? null,
        ),
      ),
    );

    return message;
  }

  async getUnreadCount(authUser: AuthUser) {
    if (authUser.role === 'SCHOOL_ADMIN') {
      const conversation = await this.prisma.supportConversation.findUnique({
        where: { schoolId: authUser.schoolId! },
      });
      if (!conversation) return { count: 0 };
      const count = await this.prisma.supportMessage.count({
        where: {
          conversationId: conversation.id,
          readAt: null,
          sender: { role: 'SUPER_ADMIN' },
        },
      });
      return { count };
    }

    if (authUser.role === 'SUPER_ADMIN') {
      const count = await this.prisma.supportMessage.count({
        where: { readAt: null, sender: { role: 'SCHOOL_ADMIN' } },
      });
      return { count };
    }

    return { count: 0 };
  }
}
