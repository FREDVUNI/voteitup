import { SetMetadata } from '@nestjs/common';

export type PlanFeature = 'blog' | 'messaging';

export const REQUIRES_FEATURE_KEY = 'requiresFeature';
export const RequiresFeature = (feature: PlanFeature) =>
  SetMetadata(REQUIRES_FEATURE_KEY, feature);
