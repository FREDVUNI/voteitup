import { IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  attachmentUrl?: string;
}
