import { Plan, School } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { resolveEffectivePlan } from './effective-plan';

export async function serializeSchool(
  prisma: PrismaService,
  school: (School & { plan: Plan }) | null,
) {
  if (!school) return null;
  const effectivePlan = await resolveEffectivePlan(prisma, school);
  return {
    id: school.id,
    name: school.name,
    slug: school.slug,
    subscriptionStatus: school.subscriptionStatus,
    expiresAt: school.expiresAt,
    isExpired: effectivePlan.id !== school.plan.id,
    plan: {
      name: effectivePlan.name,
      maxVoters: effectivePlan.maxVoters,
      maxActiveCampaigns: effectivePlan.maxActiveCampaigns,
      blogEnabled: effectivePlan.blogEnabled,
      messagingEnabled: effectivePlan.messagingEnabled,
    },
  };
}
