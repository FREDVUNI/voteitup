import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { generateJoinCode } from '../common/utils/join-code';
import { slugify } from '../common/utils/slugify';
import { CreateSchoolDto } from './dto/create-school.dto';
import { UpdateSchoolSubscriptionDto } from './dto/update-school-subscription.dto';

const SETUP_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function isSubscriptionExpired(
  subscriptionStatus: string,
  expiresAt: Date | null,
): boolean {
  return (
    (subscriptionStatus === 'TRIALING' ||
      subscriptionStatus === 'COMPLIMENTARY') &&
    expiresAt !== null &&
    expiresAt.getTime() < Date.now()
  );
}

@Injectable()
export class SuperAdminService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private mailService: MailService,
  ) {}

  async listSchools() {
    const schools = await this.prisma.school.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        plan: true,
        _count: {
          select: {
            users: { where: { role: 'VOTER' } },
            campaigns: { where: { status: 'ACTIVE' } },
          },
        },
      },
    });
    return schools.map((school) => ({
      id: school.id,
      name: school.name,
      slug: school.slug,
      subscriptionStatus: school.subscriptionStatus,
      expiresAt: school.expiresAt,
      isExpired: isSubscriptionExpired(
        school.subscriptionStatus,
        school.expiresAt,
      ),
      createdAt: school.createdAt,
      plan: {
        id: school.plan.id,
        name: school.plan.name,
        maxVoters: school.plan.maxVoters,
        maxActiveCampaigns: school.plan.maxActiveCampaigns,
      },
      voterCount: school._count.users,
      activeCampaignCount: school._count.campaigns,
    }));
  }

  async createSchool(dto: CreateSchoolDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.adminEmail },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const plan = await this.prisma.plan.findUnique({
      where: { id: dto.planId },
    });
    if (!plan) {
      throw new BadRequestException('That plan does not exist');
    }

    const subscriptionStatus = dto.subscriptionStatus ?? 'ACTIVE';
    let expiresAt: Date | null = null;
    if (
      subscriptionStatus === 'TRIALING' ||
      subscriptionStatus === 'COMPLIMENTARY'
    ) {
      if (dto.expiresAt) {
        expiresAt = new Date(dto.expiresAt);
      } else if (subscriptionStatus === 'TRIALING') {
        throw new BadRequestException('Trialing schools need an end date.');
      }
    }

    const baseSlug = slugify(dto.schoolName);
    let slug = baseSlug;
    let suffix = 1;
    while (await this.prisma.school.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    let joinCode = generateJoinCode();
    while (await this.prisma.school.findUnique({ where: { joinCode } })) {
      joinCode = generateJoinCode();
    }

    // The admin never sees this password — they set their own via the
    // account-setup link sent below.
    const unusablePassword = crypto.randomBytes(32).toString('hex');
    const passwordHash = await bcrypt.hash(unusablePassword, 12);

    const { school, admin } = await this.prisma.$transaction(async (tx) => {
      const school = await tx.school.create({
        data: {
          name: dto.schoolName,
          slug,
          joinCode,
          planId: dto.planId,
          subscriptionStatus,
          expiresAt,
        },
      });
      const admin = await tx.user.create({
        data: {
          email: dto.adminEmail,
          passwordHash,
          name: dto.adminName,
          role: 'SCHOOL_ADMIN',
          schoolId: school.id,
          emailVerifiedAt: new Date(),
        },
      });
      return { school, admin };
    });

    const rawToken = crypto.randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: {
        tokenHash: hashToken(rawToken),
        userId: admin.id,
        expiresAt: new Date(Date.now() + SETUP_TOKEN_TTL_MS),
      },
    });
    const dashboardUrl =
      this.config.get<string>('DASHBOARD_URL') ?? 'http://localhost:3000';
    const setupUrl = `${dashboardUrl}/reset-password?token=${rawToken}`;
    await this.mailService.sendAccountSetup(admin.email, setupUrl);

    return {
      school: { id: school.id, name: school.name, slug: school.slug },
      admin: { id: admin.id, name: admin.name, email: admin.email },
      message: `School created. A setup email was sent to ${admin.email}.`,
    };
  }

  async updateSchoolSubscription(id: number, dto: UpdateSchoolSubscriptionDto) {
    const school = await this.prisma.school.findUnique({ where: { id } });
    if (!school) {
      throw new NotFoundException('School not found');
    }
    if (dto.planId !== undefined) {
      const plan = await this.prisma.plan.findUnique({
        where: { id: dto.planId },
      });
      if (!plan) {
        throw new BadRequestException('That plan does not exist');
      }
    }

    const resultingStatus = dto.subscriptionStatus ?? school.subscriptionStatus;
    let expiresAt: Date | null;
    if (resultingStatus === 'ACTIVE' || resultingStatus === 'CANCELED') {
      expiresAt = null;
    } else if (dto.expiresAt !== undefined) {
      expiresAt = new Date(dto.expiresAt);
    } else {
      expiresAt = school.expiresAt;
    }
    if (resultingStatus === 'TRIALING' && !expiresAt) {
      throw new BadRequestException('Trialing schools need an end date.');
    }

    const expiresAtChanged =
      (expiresAt?.getTime() ?? null) !== (school.expiresAt?.getTime() ?? null);

    const updated = await this.prisma.school.update({
      where: { id },
      data: {
        planId: dto.planId,
        subscriptionStatus: dto.subscriptionStatus,
        expiresAt,
        ...(expiresAtChanged
          ? { trialReminderSentAt: null, trialExpiredNotifiedAt: null }
          : {}),
      },
      include: { plan: true },
    });

    return {
      ...updated,
      isExpired: isSubscriptionExpired(
        updated.subscriptionStatus,
        updated.expiresAt,
      ),
    };
  }

  async listContactMessages() {
    return this.prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async markContactMessageRead(id: number) {
    const message = await this.prisma.contactMessage.findUnique({
      where: { id },
    });
    if (!message) {
      throw new NotFoundException('Message not found');
    }
    return this.prisma.contactMessage.update({
      where: { id },
      data: { readAt: message.readAt ?? new Date() },
    });
  }
}
