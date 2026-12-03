import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';

export const USERS = [{ id: 1, email: 'ana@ejemplo.com', password: 'secreto123' }];

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({ usernameField: 'email' });
  }

  validate(email: string, password: string) {
    const user = USERS.find((candidate) => candidate.email === email);
    if (!user || user.password !== password) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }
    return { id: user.id, email: user.email };
  }
}
