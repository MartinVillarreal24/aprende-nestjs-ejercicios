import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';

export const USERS = [{ id: 1, email: 'ana@ejemplo.com', password: 'secreto123' }];

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  // TODO: the login form sends "email" (not "username"): tell passport-local.
  constructor() {
    super();
  }

  // TODO: look the user up and check the password. If they do not match,
  // throw UnauthorizedException. Otherwise return { id, email } (never the password).
  validate(email: string, password: string) {
    return USERS[0];
  }
}
