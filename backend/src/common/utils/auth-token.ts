import { JwtService } from '@nestjs/jwt';

export interface TokenSubject {
  id: number;
  email: string;
  role: string;
  schoolId: number | null;
  tokenVersion: number;
}

export function signAuthToken(
  jwtService: JwtService,
  user: TokenSubject,
): Promise<string> {
  return jwtService.signAsync({
    sub: user.id,
    email: user.email,
    role: user.role,
    schoolId: user.schoolId,
    tokenVersion: user.tokenVersion,
  });
}
