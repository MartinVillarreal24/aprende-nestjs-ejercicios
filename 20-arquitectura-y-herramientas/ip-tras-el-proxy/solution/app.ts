import { Controller, Get, Ip, Module } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';

@Controller()
export class IpController {
  @Get('ip')
  ip(@Ip() ip: string): { ip: string } {
    return { ip };
  }
}

@Module({ controllers: [IpController] })
export class AppModule {}

// Exercise: the API runs behind exactly one proxy that we control (the
// Next.js server). Configure Express so that the client address comes from
// the X-Forwarded-For header that this proxy adds, and a client cannot fake
// it by sending its own header with more addresses.
export function configurarApp(app: NestExpressApplication): void {
  app.set('trust proxy', 1);
}
