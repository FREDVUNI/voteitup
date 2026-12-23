import { IsIn, IsISO8601, IsInt, IsOptional } from 'class-validator';

export class UpdateSchoolSubscriptionDto {
  @IsOptional()
  @IsInt()
  planId?: number;

  @IsOptional()
  @IsIn(['ACTIVE', 'TRIALING', 'COMPLIMENTARY', 'CANCELED'])
  subscriptionStatus?: 'ACTIVE' | 'TRIALING' | 'COMPLIMENTARY' | 'CANCELED';

  @IsOptional()
  @IsISO8601()
  expiresAt?: string;
}
