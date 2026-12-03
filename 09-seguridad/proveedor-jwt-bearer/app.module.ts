import { Controller, Get, Module } from '@nestjs/common';
import { AuthenticationModule, CurrentUser } from '@nestjs/authentication';
import { JwtAuth, UsersRepository, type User } from './jwt-auth.js';

export const KEY = 'una-clave-de-prueba-de-al-menos-32-bytes!!';

@Controller()
class MeController {
  @Get('me')
  me(@CurrentUser() user: User) {
    return user;
  }
}

@Module({
  imports: [
    AuthenticationModule.forRoot({
      accessToken: { key: KEY, issuer: 'https://api.ejemplo.com', audience: 'web', ttl: '15m' },
    }),
  ],
  controllers: [MeController],
  providers: [UsersRepository, JwtAuth],
})
export class AppModule {}
