import { Controller, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller()
export class SessionController {
  // TODO: store the session id in a cookie named "sid" that JavaScript on the page cannot read,
  // that is only sent over HTTPS, that is not sent on cross-site requests (sameSite 'lax'),
  // that lasts one hour and that is valid for the whole site.
  @HttpCode(200)
  @Post('login')
  login(@Res({ passthrough: true }) res: Response) {
    res.cookie('sid', 'abc123');
    return { ok: true };
  }

  // TODO: sign out: remove the cookie. The browser only deletes it if the options match.
  @HttpCode(200)
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    return { ok: true };
  }
}
