import { Controller, Get, Module, Req } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { Request } from 'express';
import { AuthGuard, Public } from './auth.guard.js';

@Controller()
class DemoController {
  @Public()
  @Get('salud')
  salud() {
    return { ok: true };
  }

  @Get('perfil')
  perfil(@Req() request: Request & { user?: { sub: number } }) {
    return { sub: request.user?.sub };
  }
}

@Module({
  imports: [JwtModule.register({ global: true, secret: 'secreto-de-prueba', signOptions: { expiresIn: '60s' } })],
  controllers: [DemoController],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
