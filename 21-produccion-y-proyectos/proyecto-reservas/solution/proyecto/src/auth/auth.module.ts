import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { JwtAuth } from './jwt-auth.provider.js';
import { UsersRepository } from './users.repository.js';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      // Refresh tokens live in memory: fine for a tutorial, not for production
      // (lesson 1 of this section shows what happens without this line).
      allowInMemoryStorage: true,
      accessToken: {
        key: process.env.JWT_SECRET!,
        issuer: 'https://tienda.ejemplo.com',
        audience: 'web',
        ttl: '15m',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [UsersRepository, CredentialsService, JwtAuth],
  exports: [UsersRepository],
})
export class AuthModule {}
