import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { generateJoinCode } from '../common/utils/join-code';
import { serializeSchool } from '../common/utils/serialize-school';
import { resolveEffectivePlan } from '../common/utils/effective-plan';
import { RegisterSchoolDto } from './dto/register-school.dto';
import { RegisterVoterDto } from './dto/register-voter.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'school'
  );
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private mailService: MailService,
  ) {}

  private async issueToken(user: {
    id: number;
    email: string;
    role: string;
    schoolId: number | null;
  }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
    };
    return this.jwtService.signAsync(payload);
  }

  async registerSchool(dto: RegisterSchoolDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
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

    const defaultPlan = await this.prisma.plan.findFirst({
      where: { isDefault: true },
    });
    if (!defaultPlan) {
      throw new BadRequestException(
        'No default plan is configured. Please contact support.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const { school, admin } = await this.prisma.$transaction(async (tx) => {
      const school = await tx.school.create({
        data: { name: dto.schoolName, slug, joinCode, planId: defaultPlan.id },
      });
      const admin = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          name: dto.adminName,
          role: 'SCHOOL_ADMIN',
          schoolId: school.id,
          emailVerifiedAt: new Date(),
        },
      });
      return { school, admin };
    });

    const token = await this.issueToken(admin);
    return {
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      school: await serializeSchool(this.prisma, {
        ...school,
        plan: defaultPlan,
      }),
    };
  }

  async registerVoter(dto: RegisterVoterDto) {
    const school = await this.prisma.school.findUnique({
      where: { joinCode: dto.joinCode.trim().toUpperCase() },
      include: { plan: true },
    });
    if (!school) {
      throw new BadRequestException('Invalid school code');
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const effectivePlan = await resolveEffectivePlan(this.prisma, school);
    if (effectivePlan.maxVoters !== null) {
      const voterCount = await this.prisma.user.count({
        where: { schoolId: school.id, role: 'VOTER' },
      });
      if (voterCount >= effectivePlan.maxVoters) {
        throw new BadRequestException(
          `This school's plan allows up to ${effectivePlan.maxVoters} voters. Contact your school admin.`,
        );
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const voter = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name,
        role: 'VOTER',
        schoolId: school.id,
        emailVerifiedAt: null,
      },
    });

    await this.sendVerificationEmail(voter.id, voter.email);

    return {
      message:
        "We've sent a verification link to your email. Check your inbox to finish creating your account.",
    };
  }

  async verifyEmail(dto: VerifyEmailDto) {
    const tokenHash = hashToken(dto.token);
    const verificationToken =
      await this.prisma.emailVerificationToken.findUnique({
        where: { tokenHash },
      });

    if (
      !verificationToken ||
      verificationToken.usedAt ||
      verificationToken.expiresAt < new Date()
    ) {
      throw new BadRequestException(
        'This verification link is invalid or has expired.',
      );
    }

    const [user] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: verificationToken.userId },
        data: { emailVerifiedAt: new Date() },
        include: { school: { include: { plan: true } } },
      }),
      this.prisma.emailVerificationToken.update({
        where: { id: verificationToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    const token = await this.issueToken(user);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      school: await serializeSchool(this.prisma, user.school),
    };
  }

  async resendVerification(dto: ResendVerificationDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Always respond the same way whether or not the account exists, or is
    // already verified, so this endpoint can't be used to find out which
    // emails are registered.
    if (user && !user.emailVerifiedAt) {
      await this.prisma.emailVerificationToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await this.sendVerificationEmail(user.id, user.email);
    }

    return {
      message:
        "If an unverified account exists for that email, we've sent a new verification link.",
    };
  }

  private async sendVerificationEmail(userId: number, email: string) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    await this.prisma.emailVerificationToken.create({
      data: {
        tokenHash: hashToken(rawToken),
        userId,
        expiresAt: new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS),
      },
    });

    const dashboardUrl =
      this.config.get<string>('DASHBOARD_URL') ?? 'http://localhost:3000';
    const verifyUrl = `${dashboardUrl}/verify-email?token=${rawToken}`;
    await this.mailService.sendEmailVerification(email, verifyUrl);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { school: { include: { plan: true } } },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const matches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.role === 'VOTER' && !user.emailVerifiedAt) {
      throw new UnauthorizedException(
        'Please verify your email before logging in.',
      );
    }

    const token = await this.issueToken(user);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      school: await serializeSchool(this.prisma, user.school),
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Always respond the same way whether or not the account exists, so
    // this endpoint can't be used to find out which emails are registered.
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      await this.prisma.passwordResetToken.create({
        data: {
          tokenHash: hashToken(rawToken),
          userId: user.id,
          expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        },
      });

      const dashboardUrl =
        this.config.get<string>('DASHBOARD_URL') ?? 'http://localhost:3000';
      const resetUrl = `${dashboardUrl}/reset-password?token=${rawToken}`;
      await this.mailService.sendPasswordReset(user.email, resetUrl);
    }

    return {
      message:
        "If an account exists for that email, we've sent password reset instructions.",
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = hashToken(dto.token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new BadRequestException(
        'This reset link is invalid or has expired.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Your password has been reset. You can now log in.' };
  }
}
