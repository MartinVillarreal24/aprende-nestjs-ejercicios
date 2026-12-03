import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { firmar } from './pagos.controller.js';

describe('firma-del-pago: POST /pagos/notificar', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    // `rawBody: true` is the application option the lesson explains.
    app = moduleRef.createNestApplication({ rawBody: true });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const cuerpo = '{"monto":10,"moneda":"EUR"}';

  it('acepta una notificación con la firma correcta', async () => {
    const res = await request(app.getHttpServer())
      .post('/pagos/notificar')
      .set('Content-Type', 'application/json')
      .set('X-Firma', firmar(Buffer.from(cuerpo)))
      .send(cuerpo);

    expect(res.status, 'Con la firma correcta debería responder con estado 200 (o 201).').toBeLessThan(300);
    expect(res.body, 'Con la firma correcta debería devolver { ok: true }. Calcula la firma con firmar(req.rawBody).').toEqual({ ok: true });
  });

  it('rechaza una firma que no coincide', async () => {
    const res = await request(app.getHttpServer())
      .post('/pagos/notificar')
      .set('Content-Type', 'application/json')
      .set('X-Firma', 'a'.repeat(64))
      .send(cuerpo);

    expect(res.status, 'Con una firma incorrecta debería responder con estado 401.').toBe(401);
    expect(res.body, 'Con una firma incorrecta debería devolver { ok: false }.').toEqual({ ok: false });
  });

  it('firma los bytes exactos, no el objeto ya interpretado', async () => {
    // Same JSON object, different bytes (an extra space): the signature of the original bytes no longer matches.
    const res = await request(app.getHttpServer())
      .post('/pagos/notificar')
      .set('Content-Type', 'application/json')
      .set('X-Firma', firmar(Buffer.from(cuerpo)))
      .send('{"monto":10, "moneda":"EUR"}');

    expect(res.status, 'La firma debe calcularse sobre los bytes exactos que llegaron (req.rawBody), no sobre JSON.stringify(req.body).').toBe(401);
  });
});
