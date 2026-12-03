import { createHmac, timingSafeEqual } from 'node:crypto';
import { Controller, Headers, Post, Req, Res } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request, Response } from 'express';

export const SECRETO = 'clave-del-banco';

export function firmar(cuerpo: Buffer): string {
  return createHmac('sha256', SECRETO).update(cuerpo).digest('hex');
}

export function coincide(firma: string | undefined, esperada: string): boolean {
  return firma?.length === esperada.length && timingSafeEqual(Buffer.from(firma), Buffer.from(esperada));
}

@Controller('pagos')
export class PagosController {
  @Post('notificar')
  notificar(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-firma') firma: string,
    @Res({ passthrough: true }) res: Response,
  ): { ok: boolean } {
    const valida = req.rawBody !== undefined && coincide(firma, firmar(req.rawBody));
    if (!valida) {
      res.status(401);
    }
    return { ok: valida };
  }
}
