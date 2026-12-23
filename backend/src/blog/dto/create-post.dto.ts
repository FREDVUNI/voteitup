import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
} from 'class-validator';

export class CreatePostDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsOptional()
  @IsString()
  excerpt?: string;

  @IsString()
  @MinLength(1)
  content: string;

  // require_tld: false so this still validates in local dev, where the
  // backend serves uploads from a bare "localhost" origin with no TLD.
  @IsOptional()
  @IsUrl({ require_protocol: true, require_tld: false })
  coverImageUrl?: string;

  @IsOptional()
  @IsBoolean()
  published?: boolean;
}
