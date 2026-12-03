import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export const JWT_SECRET = 'secreto-de-prueba';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // TODO: tokens are signed with JWT_SECRET, and expired ones must be refused.
      secretOrKey: 'cambiame',
    });
  }

  // TODO: the payload is { sub, email }. Return { id: sub, email } so req.user has an `id`.
  validate(payload: { sub: number; email: string }) {
    return payload;
  }
}
