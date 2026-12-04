import { Controller, Cookies, Get, HttpCode, Post, Res } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

// Exercise: the application is created with `cookies: { secret }`.
// - `POST /entrar` stores the user id `ana` in a SIGNED cookie called `uid` (not readable by scripts).
// - `GET /yo` answers `{ uid }` with the value of the signed cookie, or `{ uid: null }` when it is
//   missing, unsigned or tampered with.
// - `POST /salir` clears the cookie and answers 204.
@Controller()
export class IdentidadController {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  @Post('entrar')
  entrar(@Res({ passthrough: true }) res: unknown): { ok: boolean } {
    this.adapterHost.httpAdapter.setCookie?.(res, 'uid', 'ana', { httpOnly: true });
    return { ok: true };
  }

  @Get('yo')
  yo(@Cookies('uid') uid?: string): { uid: string | null } {
    return { uid: uid ?? null };
  }

  @Post('salir')
  @HttpCode(204)
  salir(): void {}
}
