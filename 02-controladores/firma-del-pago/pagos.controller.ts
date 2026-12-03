import { createHmac, timingSafeEqual } from 'node:crypto';
import { Controller, Headers, Post } from '@nestjs/common';

export const SECRETO = 'clave-del-banco';

export function firmar(cuerpo: Buffer): string {
  return createHmac('sha256', SECRETO).update(cuerpo).digest('hex');
}

export function coincide(firma: string | undefined, esperada: string): boolean {
  return firma?.length === esperada.length && timingSafeEqual(Buffer.from(firma), Buffer.from(esperada));
}

@Controller('pagos')
export class PagosController {
  // Exercise: the bank sends its signature in the X-Firma header: the HMAC of the exact bytes
  // of the body, computed with firmar(). Read the raw body from the request and compare it with
  // coincide(). When it matches, respond 200 with { ok: true }; otherwise respond 401 with
  // { ok: false } (set the status through the response object and still return the body).
  @Post('notificar')
  notificar(@Headers('x-firma') firma: string): { ok: boolean } {
    return { ok: false };
  }
}
