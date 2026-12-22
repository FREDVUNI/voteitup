import { ArrayMinSize, IsArray, IsString, MinLength } from 'class-validator';

export class CreatePollDto {
  @IsString()
  @MinLength(2)
  question: string;

  @IsArray()
  @ArrayMinSize(2, { message: 'A poll needs at least 2 options' })
  @IsString({ each: true })
  options: string[];
}
