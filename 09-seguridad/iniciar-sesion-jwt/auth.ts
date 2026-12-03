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

  // TODO: find the user, check the password and answer { access_token } with a JWT
  // whose payload has `sub` (the id) and `email`. Wrong email or password: 401.
  async signIn(email: string, password: string): Promise<{ access_token: string }> {
    return { access_token: '' };
  }
}
