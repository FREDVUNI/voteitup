import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePlanDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsInt()
  @Min(0)
  priceCents: number;

  @IsOptional()
  @IsIn(['month', 'year'])
  interval?: 'month' | 'year';

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxVoters?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxActiveCampaigns?: number;

  @IsOptional()
  @IsBoolean()
  blogEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  messagingEnabled?: boolean;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
