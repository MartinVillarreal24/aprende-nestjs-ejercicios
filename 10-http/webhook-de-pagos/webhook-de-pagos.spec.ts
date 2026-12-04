import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import { signWebhook } from '@nestjs/webhooks/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PagosModule, SECRETO, pagosRecibidos } from './pagos.module.js';

describe('webhook-de-pagos: POST /webhooks/pagos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await NestFactory.create(PagosModule, { logger: false, rawBody: true });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    pagosRecibidos.length = 0;
  });

  const enviar = ({ body, headers }: { body: string; headers: Record<string, string> }) =>
    request(app.getHttpServer()).post('/webhooks/pagos').set(headers).send(body);

  it('acepta un webhook bien firmado y lee su contenido', async () => {
    const firmado = signWebhook({ scheme: 'standard', secret: SECRETO, id: 'msg_a', payload: { type: 'pago.ok', orderId: 'A-1' } });
    const res = await enviar(firmado);
    expect(res.status, 'Un webhook bien firmado debería responder 200. Decora el método con @VerifyWebhook(\'pagos\') y @HttpCode(200).').toBe(200);
    expect(pagosRecibidos, 'El método debería recibir el contenido con @WebhookPayload() y guardar orderId: ["A-1"].').toEqual(['A-1']);
  });

  it('rechaza un cuerpo alterado con 401 y no ejecuta el método', async () => {
    const firmado = signWebhook({ scheme: 'standard', secret: SECRETO, id: 'msg_b', payload: { type: 'pago.ok', orderId: 'B-1' } });
    const res = await enviar({ headers: firmado.headers, body: firmado.body.replace('B-1', 'B-2') });
    expect(res.status, 'Si el cuerpo no coincide con la firma debería responder 401.').toBe(401);
    expect(pagosRecibidos, 'Un webhook rechazado no debe llegar al método.').toEqual([]);
  });

  it('rechaza una petición sin firma', async () => {
    const res = await request(app.getHttpServer()).post('/webhooks/pagos').send({ orderId: 'C-1' });
    expect(res.status).toBe(401);
    expect(pagosRecibidos).toEqual([]);
  });

  it('rechaza un webhook demasiado antiguo (repetición de un aviso viejo)', async () => {
    const viejo = signWebhook({
      scheme: 'standard', secret: SECRETO, id: 'msg_old', payload: { orderId: 'D-1' },
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
    });
    const res = await enviar(viejo);
    expect(res.status, 'Un aviso firmado hace una hora está fuera de la tolerancia (5 minutos): 401.').toBe(401);
  });

  it('no procesa dos veces el mismo id', async () => {
    const firmado = signWebhook({ scheme: 'standard', secret: SECRETO, id: 'msg_dup', payload: { orderId: 'E-1' } });
    expect((await enviar(firmado)).status).toBe(200);
    const repetido = await enviar(firmado);
    expect(repetido.status, 'El segundo envío del mismo id responde 2xx para que el emisor deje de reintentar.').toBeLessThan(300);
    expect(pagosRecibidos, 'El método debería ejecutarse una sola vez para el mismo webhook-id.').toEqual(['E-1']);
  });
});
