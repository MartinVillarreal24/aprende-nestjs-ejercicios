import { BadRequestException, Controller, Cookies, Get, Param, Post, Res } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

// Exercise:
// - `GET /preferencias` answers `{ tema }` with the value of the `tema` cookie, or 'claro' when the
//   request does not carry it.
// - `POST /preferencias/tema/:valor` accepts 'claro' or 'oscuro' (anything else: 400) and stores it
//   in a `tema` cookie that scripts cannot read, is sent on same-site navigation only (`lax`) and
//   lasts 30 days. Remember that `maxAge` is in seconds.
@Controller('preferencias')
export class PreferenciasController {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  @Get()
  leer(@Cookies('tema') tema?: string): { tema: string } {
    return { tema: tema ?? 'claro' };
  }

  @Post('tema/:valor')
  guardar(@Param('valor') valor: string, @Res({ passthrough: true }) res: unknown): { guardado: string } {
    if (valor !== 'claro' && valor !== 'oscuro') {
      throw new BadRequestException('Tema desconocido');
    }
    this.adapterHost.httpAdapter.setCookie?.(res, 'tema', valor, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });
    return { guardado: valor };
  }
}
