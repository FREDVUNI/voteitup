import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterSchoolDto {
  @IsString()
  @MinLength(2)
  schoolName: string;

  @IsString()
  @MinLength(2)
  adminName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
