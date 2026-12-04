import { Body, ConflictException, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { z } from 'zod';
import { CredentialsService } from './credentials.service.js';
import type { User } from './users.repository.js';

const credentialsSchema = z.strictObject({
  email: z.email(),
  password: z.string().min(8),
});
type Credentials = z.infer<typeof credentialsSchema>;

@Controller()
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly tokens: TokenService,
  ) {}

  @Public()
  @Post('auth/sign-up')
  async signUp(@Body({ schema: credentialsSchema }) body: Credentials) {
    const user = await this.credentials.register(body.email, body.password);
    if (!user) throw new ConflictException('Ese email ya está registrado');
    return user;
  }

  @Public()
  @HttpCode(200)
  @Post('auth/token')
  async signIn(@Body({ schema: credentialsSchema }) body: Credentials) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) throw new UnauthorizedException('Email o contraseña incorrectos');
    return this.tokens.issue(String(user.id));
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return user;
  }
}
