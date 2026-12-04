import { Injectable, Module } from '@nestjs/common';
import {
  AuthenticationModule,
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { GreetingController, type User } from './greeting.controller.js';

export const KEY = 'una-clave-de-prueba-de-al-menos-32-bytes!!';

@Injectable()
class JwtAuth extends JwtBearerProvider<User> {
  constructor(registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  validate({ sub }: JwtClaims) {
    return sub === '1' ? { id: '1', email: 'ana@ejemplo.com' } : null;
  }
}

@Module({
  imports: [
    AuthenticationModule.forRoot({
      accessToken: { key: KEY, issuer: 'https://api.ejemplo.com', audience: 'web', ttl: '15m' },
    }),
  ],
  controllers: [GreetingController],
  providers: [JwtAuth],
})
export class AppModule {}
