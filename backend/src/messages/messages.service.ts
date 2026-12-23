import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { SendMessageDto } from './dto/send-message.dto';

const senderSelect = {
  select: { id: true, name: true, role: true },
} as const;

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  private async getOrCreateMyConversation(authUser: AuthUser) {
    const schoolId = authUser.schoolId!;
    const existing = await this.prisma.conversation.findUnique({
      where: { schoolId_voterId: { schoolId, voterId: authUser.sub } },
    });
    if (existing) return existing;
    return this.prisma.conversation.create({
      data: { schoolId, voterId: authUser.sub },
    });
  }

  async getMyMessages(authUser: AuthUser) {
    const conversation = await this.getOrCreateMyConversation(authUser);
    const messages = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      include: { sender: senderSelect },
    });
    await this.prisma.message.updateMany({
      where: {
        conversationId: conversation.id,
        senderId: { not: authUser.sub },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
    return { conversationId: conversation.id, messages };
  }

  async sendMyMessage(authUser: AuthUser, dto: SendMessageDto) {
    const conversation = await this.getOrCreateMyConversation(authUser);
    const message = await this.prisma.message.create({
      data: { conversationId: conversation.id, senderId: authUser.sub, body: dto.body },
      include: { sender: senderSelect },
    });
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });
    return message;
  }

  async listConversations(authUser: AuthUser) {
    const conversations = await this.prisma.conversation.findMany({
      where: { schoolId: authUser.schoolId! },
      orderBy: { updatedAt: 'desc' },
      include: {
        voter: { select: { id: true, name: true, email: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { sender: senderSelect } },
      },
    });

    const conversationIds = conversations.map((c) => c.id);
    const unreadRows = conversationIds.length
      ? await this.prisma.message.groupBy({
          by: ['conversationId', 'senderId'],
          where: { conversationId: { in: conversationIds }, readAt: null },
          _count: { _all: true },
        })
      : [];

    const voterIdByConversation = new Map(conversations.map((c) => [c.id, c.voterId]));
    const unreadByConversation = new Map<number, number>();
    for (const row of unreadRows) {
      if (row.senderId === voterIdByConversation.get(row.conversationId)) {
        unreadByConversation.set(
          row.conversationId,
          (unreadByConversation.get(row.conversationId) ?? 0) + row._count._all,
        );
      }
    }

    return conversations.map((c) => ({
      id: c.id,
      voter: c.voter,
      updatedAt: c.updatedAt,
      lastMessage: c.messages[0] ?? null,
      unreadCount: unreadByConversation.get(c.id) ?? 0,
    }));
  }

  async getConversationMessages(authUser: AuthUser, conversationId: number) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, schoolId: authUser.schoolId! },
      include: { voter: { select: { id: true, name: true, email: true } } },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: { sender: senderSelect },
    });

    await this.prisma.message.updateMany({
      where: { conversationId, senderId: conversation.voterId, readAt: null },
      data: { readAt: new Date() },
    });

    return { conversation, messages };
  }

  async sendToConversation(authUser: AuthUser, conversationId: number, dto: SendMessageDto) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, schoolId: authUser.schoolId! },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const message = await this.prisma.message.create({
      data: { conversationId, senderId: authUser.sub, body: dto.body },
      include: { sender: senderSelect },
    });
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
    return message;
  }
}
