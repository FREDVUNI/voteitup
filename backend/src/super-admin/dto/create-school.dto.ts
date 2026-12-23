import {
  IsEmail,
  IsIn,
  IsISO8601,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateSchoolDto {
  @IsString()
  @MinLength(2)
  schoolName: string;

  @IsString()
  @MinLength(2)
  adminName: string;

  @IsEmail()
  adminEmail: string;

  @IsInt()
  planId: number;

  @IsOptional()
  @IsIn(['ACTIVE', 'TRIALING', 'COMPLIMENTARY', 'CANCELED'])
  subscriptionStatus?: 'ACTIVE' | 'TRIALING' | 'COMPLIMENTARY' | 'CANCELED';

  @IsOptional()
  @IsISO8601()
  expiresAt?: string;
}
