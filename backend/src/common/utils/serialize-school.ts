import { Plan, School } from '@prisma/client';

export function serializeSchool(school: (School & { plan: Plan }) | null) {
  if (!school) return null;
  return {
    id: school.id,
    name: school.name,
    slug: school.slug,
    plan: {
      name: school.plan.name,
      maxVoters: school.plan.maxVoters,
      maxActiveCampaigns: school.plan.maxActiveCampaigns,
      blogEnabled: school.plan.blogEnabled,
      messagingEnabled: school.plan.messagingEnabled,
    },
  };
}
