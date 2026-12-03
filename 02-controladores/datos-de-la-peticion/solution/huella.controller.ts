import { Controller, Get, Headers, Req } from '@nestjs/common';
import type { Request } from 'express';

@Controller('huella')
export class HuellaController {
  @Get()
  huella(
    @Req() req: Request,
    @Headers('user-agent') agente: string,
    @Headers('accept-language') idioma: string,
  ): { metodo: string; ruta: string; agente: string; idioma: string } {
    return { metodo: req.method, ruta: req.path, agente, idioma };
  }
}
