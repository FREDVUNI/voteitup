import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { SendMessageDto } from './dto/send-message.dto';

const senderSelect = {
  select: { id: true, name: true, role: true },
} as const;

const directPeerSelect = {
  select: { id: true, name: true, email: true },
} as const;

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  private assertHasContent(dto: SendMessageDto) {
    if (!dto.body?.trim() && !dto.attachmentUrl) {
      throw new BadRequestException('Message must have text or an attachment');
    }
  }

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
    this.assertHasContent(dto);
    const conversation = await this.getOrCreateMyConversation(authUser);
    const message = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: authUser.sub,
        body: dto.body,
        attachmentUrl: dto.attachmentUrl,
      },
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
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { sender: senderSelect },
        },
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

    const voterIdByConversation = new Map(
      conversations.map((c) => [c.id, c.voterId]),
    );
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

  async sendToConversation(
    authUser: AuthUser,
    conversationId: number,
    dto: SendMessageDto,
  ) {
    this.assertHasContent(dto);
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, schoolId: authUser.schoolId! },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId: authUser.sub,
        body: dto.body,
        attachmentUrl: dto.attachmentUrl,
      },
      include: { sender: senderSelect },
    });
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
    return message;
  }

  async listDirectory(authUser: AuthUser) {
    return this.prisma.user.findMany({
      where: {
        schoolId: authUser.schoolId!,
        role: 'VOTER',
        id: { not: authUser.sub },
      },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true },
    });
  }

  private async getOrCreateDirectConversation(
    authUser: AuthUser,
    otherUserId: number,
  ) {
    const schoolId = authUser.schoolId!;
    if (otherUserId === authUser.sub) {
      throw new BadRequestException("You can't message yourself");
    }

    const other = await this.prisma.user.findFirst({
      where: { id: otherUserId, schoolId, role: 'VOTER' },
    });
    if (!other) {
      throw new NotFoundException('Voter not found');
    }

    const userAId = Math.min(authUser.sub, otherUserId);
    const userBId = Math.max(authUser.sub, otherUserId);

    const existing = await this.prisma.directConversation.findUnique({
      where: { schoolId_userAId_userBId: { schoolId, userAId, userBId } },
    });
    if (existing) return existing;
    return this.prisma.directConversation.create({
      data: { schoolId, userAId, userBId },
    });
  }

  async listDirectConversations(authUser: AuthUser) {
    const conversations = await this.prisma.directConversation.findMany({
      where: {
        schoolId: authUser.schoolId!,
        OR: [{ userAId: authUser.sub }, { userBId: authUser.sub }],
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        userA: directPeerSelect,
        userB: directPeerSelect,
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { sender: senderSelect },
        },
      },
    });

    const conversationIds = conversations.map((c) => c.id);
    const unreadRows = conversationIds.length
      ? await this.prisma.directMessage.groupBy({
          by: ['conversationId'],
          where: {
            conversationId: { in: conversationIds },
            senderId: { not: authUser.sub },
            readAt: null,
          },
          _count: { _all: true },
        })
      : [];
    const unreadByConversation = new Map(
      unreadRows.map((row) => [row.conversationId, row._count._all]),
    );

    return conversations.map((c) => {
      const peer = c.userAId === authUser.sub ? c.userB : c.userA;
      return {
        id: c.id,
        peer,
        updatedAt: c.updatedAt,
        lastMessage: c.messages[0] ?? null,
        unreadCount: unreadByConversation.get(c.id) ?? 0,
      };
    });
  }

  async getDirectMessages(authUser: AuthUser, otherUserId: number) {
    const conversation = await this.getOrCreateDirectConversation(
      authUser,
      otherUserId,
    );
    const messages = await this.prisma.directMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      include: { sender: senderSelect },
    });
    await this.prisma.directMessage.updateMany({
      where: {
        conversationId: conversation.id,
        senderId: { not: authUser.sub },
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    const peer = await this.prisma.user.findUnique({
      where: { id: otherUserId },
      select: { id: true, name: true, email: true },
    });

    return { conversationId: conversation.id, peer, messages };
  }

  async sendDirectMessage(
    authUser: AuthUser,
    otherUserId: number,
    dto: SendMessageDto,
  ) {
    this.assertHasContent(dto);
    const conversation = await this.getOrCreateDirectConversation(
      authUser,
      otherUserId,
    );
    const message = await this.prisma.directMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: authUser.sub,
        body: dto.body,
        attachmentUrl: dto.attachmentUrl,
      },
      include: { sender: senderSelect },
    });
    await this.prisma.directConversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });
    return message;
  }

  async getUnreadCount(authUser: AuthUser) {
    if (authUser.role === 'VOTER') {
      const conversation = await this.getOrCreateMyConversation(authUser);
      const adminUnread = await this.prisma.message.count({
        where: {
          conversationId: conversation.id,
          senderId: { not: authUser.sub },
          readAt: null,
        },
      });
      const directUnread = await this.prisma.directMessage.count({
        where: {
          senderId: { not: authUser.sub },
          readAt: null,
          conversation: {
            schoolId: authUser.schoolId!,
            OR: [{ userAId: authUser.sub }, { userBId: authUser.sub }],
          },
        },
      });
      return { count: adminUnread + directUnread };
    }

    if (authUser.role === 'SCHOOL_ADMIN') {
      const conversations = await this.prisma.conversation.findMany({
        where: { schoolId: authUser.schoolId! },
        select: { id: true, voterId: true },
      });
      const conversationIds = conversations.map((c) => c.id);
      if (!conversationIds.length) return { count: 0 };

      const voterIdByConversation = new Map(
        conversations.map((c) => [c.id, c.voterId]),
      );
      const unreadRows = await this.prisma.message.groupBy({
        by: ['conversationId', 'senderId'],
        where: { conversationId: { in: conversationIds }, readAt: null },
        _count: { _all: true },
      });
      let total = 0;
      for (const row of unreadRows) {
        if (row.senderId === voterIdByConversation.get(row.conversationId)) {
          total += row._count._all;
        }
      }
      return { count: total };
    }

    return { count: 0 };
  }
}
