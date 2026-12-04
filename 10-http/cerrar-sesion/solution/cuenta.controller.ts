import { Controller, Get, HttpCode, Post, Req, Session } from '@nestjs/common';
import type { Request } from 'express';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}

// Exercise (the session middleware is already registered by the test):
// - `POST /entrar` remembers the user `ana` in the session and answers `{ ok: true }`.
// - `GET /yo` answers `{ userId }` (null when nobody is logged in).
// - `POST /salir` destroys the whole session and answers 204, so the next `/yo` gives null.
@Controller()
export class CuentaController {
  @Post('entrar')
  entrar(@Req() req: Request): { ok: boolean } {
    req.session.userId = 'ana';
    return { ok: true };
  }

  @Get('yo')
  yo(@Session() session: { userId?: string }): { userId: string | null } {
    return { userId: session.userId ?? null };
  }

  @Post('salir')
  @HttpCode(204)
  salir(@Req() req: Request): Promise<void> {
    return new Promise((resolve, reject) => {
      req.session.destroy((err) => (err ? reject(err) : resolve()));
    });
  }
}
