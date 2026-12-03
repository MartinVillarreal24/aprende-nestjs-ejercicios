import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface User {
  id: number;
  email: string;
  password: string;
}

// To keep the exercise short the passwords are not hashed here. Never do that.
export const USERS: User[] = [{ id: 1, email: 'ana@ejemplo.com', password: 'secreto123' }];

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async signIn(email: string, password: string): Promise<{ access_token: string }> {
    const user = USERS.find((candidate) => candidate.email === email);
    if (!user || user.password !== password) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }
    const payload = { sub: user.id, email: user.email };
    return { access_token: await this.jwt.signAsync(payload) };
  }
}
