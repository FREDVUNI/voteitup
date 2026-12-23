import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterVoterDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @MinLength(1)
  joinCode: string;
}
