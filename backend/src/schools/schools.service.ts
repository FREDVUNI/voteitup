import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/types/auth-user';
import { generateJoinCode } from '../common/utils/join-code';

@Injectable()
export class SchoolsService {
  constructor(private prisma: PrismaService) {}

  async getJoinCode(authUser: AuthUser) {
    const school = await this.requireSchool(authUser);
    return { joinCode: school.joinCode };
  }

  async regenerateJoinCode(authUser: AuthUser) {
    await this.requireSchool(authUser);

    let joinCode = generateJoinCode();
    while (await this.prisma.school.findUnique({ where: { joinCode } })) {
      joinCode = generateJoinCode();
    }

    const school = await this.prisma.school.update({
      where: { id: authUser.schoolId! },
      data: { joinCode },
    });
    return { joinCode: school.joinCode };
  }

  private async requireSchool(authUser: AuthUser) {
    if (!authUser.schoolId) {
      throw new ForbiddenException('No school associated with this account');
    }
    const school = await this.prisma.school.findUnique({
      where: { id: authUser.schoolId },
    });
    if (!school) {
      throw new ForbiddenException('No school associated with this account');
    }
    return school;
  }
}
