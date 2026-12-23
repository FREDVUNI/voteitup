import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PlanFeature,
  REQUIRES_FEATURE_KEY,
} from '../decorators/requires-feature.decorator';
import { AuthUser } from '../types/auth-user';
import { resolveEffectivePlan } from '../utils/effective-plan';

const FEATURE_LABELS: Record<PlanFeature, string> = {
  blog: 'Blogging',
  messaging: 'Messaging',
};

const FEATURE_FLAGS: Record<PlanFeature, 'blogEnabled' | 'messagingEnabled'> = {
  blog: 'blogEnabled',
  messaging: 'messagingEnabled',
};

@Injectable()
export class PlanFeatureGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const feature = this.reflector.getAllAndOverride<PlanFeature | undefined>(
      REQUIRES_FEATURE_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!feature) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: AuthUser | undefined = request.user;
    if (!user?.schoolId) {
      // No school to check a plan against (e.g. SUPER_ADMIN) — those routes
      // are already role-guarded away from here; let it through rather than
      // guessing.
      return true;
    }

    const school = await this.prisma.school.findUnique({
      where: { id: user.schoolId },
      include: { plan: true },
    });
    if (!school) {
      return true;
    }
    const effectivePlan = await resolveEffectivePlan(this.prisma, school);
    if (!effectivePlan[FEATURE_FLAGS[feature]]) {
      throw new ForbiddenException(
        `${FEATURE_LABELS[feature]} isn't included in your school's plan.`,
      );
    }
    return true;
  }
}
