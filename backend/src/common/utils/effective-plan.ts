import { Plan, School } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export async function resolveEffectivePlan(
  prisma: PrismaService,
  school: School & { plan: Plan },
): Promise<Plan> {
  const expired =
    (school.subscriptionStatus === 'TRIALING' ||
      school.subscriptionStatus === 'COMPLIMENTARY') &&
    school.expiresAt !== null &&
    school.expiresAt.getTime() < Date.now();
  if (!expired) return school.plan;

  const defaultPlan = await prisma.plan.findFirst({
    where: { isDefault: true },
  });
  return defaultPlan ?? school.plan;
}
