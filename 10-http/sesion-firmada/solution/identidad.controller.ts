import { Controller, Get, HttpCode, Post, Res, SignedCookies } from '@nestjs/common';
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
    this.adapterHost.httpAdapter.setCookie?.(res, 'uid', 'ana', { httpOnly: true, signed: true });
    return { ok: true };
  }

  @Get('yo')
  yo(@SignedCookies('uid') uid?: string): { uid: string | null } {
    return { uid: uid ?? null };
  }

  @Post('salir')
  @HttpCode(204)
  salir(@Res({ passthrough: true }) res: unknown): void {
    this.adapterHost.httpAdapter.clearCookie?.(res, 'uid');
  }
}
