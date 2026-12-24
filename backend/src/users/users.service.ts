import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { resolveEffectivePlan } from '../common/utils/effective-plan';
import { signAuthToken } from '../common/utils/auth-token';
import { CreateVoterDto } from './dto/create-voter.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminResetPasswordDto } from './dto/admin-reset-password.dto';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async listAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        school: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  async listMentionable(authUser: AuthUser) {
    if (!authUser.schoolId) {
      return [];
    }
    return this.prisma.user.findMany({
      where: {
        schoolId: authUser.schoolId,
        id: { not: authUser.sub },
      },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async listVoters(authUser: AuthUser) {
    const voters = await this.prisma.user.findMany({
      where: { schoolId: authUser.schoolId, role: 'VOTER' },
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    return voters;
  }

  async createVoter(authUser: AuthUser, dto: CreateVoterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const school = await this.prisma.school.findUniqueOrThrow({
      where: { id: authUser.schoolId! },
      include: { plan: true },
    });
    const effectivePlan = await resolveEffectivePlan(this.prisma, school);
    if (effectivePlan.maxVoters !== null) {
      const voterCount = await this.prisma.user.count({
        where: { schoolId: authUser.schoolId!, role: 'VOTER' },
      });
      if (voterCount >= effectivePlan.maxVoters) {
        throw new BadRequestException(
          `Your plan allows up to ${effectivePlan.maxVoters} voters. Contact support to upgrade.`,
        );
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const voter = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
        role: 'VOTER',
        schoolId: authUser.schoolId,
        emailVerifiedAt: new Date(),
      },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    return voter;
  }

  async removeVoter(authUser: AuthUser, voterId: number) {
    const voter = await this.prisma.user.findFirst({
      where: { id: voterId, schoolId: authUser.schoolId, role: 'VOTER' },
    });
    if (!voter) {
      throw new NotFoundException('Voter not found');
    }

    const voteCount = await this.prisma.vote.count({ where: { voterId } });
    if (voteCount > 0) {
      throw new ConflictException(
        'This voter has already cast votes and cannot be removed, to keep past results intact.',
      );
    }

    await this.prisma.user.delete({ where: { id: voterId } });
    return { success: true };
  }

  async changeOwnPassword(authUser: AuthUser, dto: ChangePasswordDto) {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from the current password',
      );
    }

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: authUser.sub },
    });
    const matches = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash,
    );
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });

    // Changing the password invalidates every token issued before it — issue
    // a fresh one so this session (the one making the change) stays signed in.
    const token = await signAuthToken(this.jwtService, updated);
    return { success: true, token };
  }

  async resetVoterPassword(
    authUser: AuthUser,
    voterId: number,
    dto: AdminResetPasswordDto,
  ) {
    const voter = await this.prisma.user.findFirst({
      where: { id: voterId, schoolId: authUser.schoolId, role: 'VOTER' },
    });
    if (!voter) {
      throw new NotFoundException('Voter not found');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({
      where: { id: voterId },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    return { success: true };
  }

  async resetSchoolAdminPassword(adminId: number, dto: AdminResetPasswordDto) {
    const admin = await this.prisma.user.findFirst({
      where: { id: adminId, role: 'SCHOOL_ADMIN' },
    });
    if (!admin) {
      throw new NotFoundException('School admin not found');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({
      where: { id: adminId },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    return { success: true };
  }
}
