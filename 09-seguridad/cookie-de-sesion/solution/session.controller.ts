import { Controller, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  maxAge: 60 * 60 * 1000,
  path: '/',
} as const;

@Controller()
export class SessionController {
  @HttpCode(200)
  @Post('login')
  login(@Res({ passthrough: true }) res: Response) {
    res.cookie('sid', 'abc123', COOKIE_OPTIONS);
    return { ok: true };
  }

  @HttpCode(200)
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('sid', COOKIE_OPTIONS);
    return { ok: true };
  }
}
