import { type INestApplication } from '@nestjs/common';
import { IdempotencyModule } from '@nestjs/idempotency';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CobrosController, PasarelaService } from './cobros.js';

describe('cobro-idempotente', () => {
  let app: INestApplication;
  let pasarela: PasarelaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [IdempotencyModule.forRoot()],
      controllers: [CobrosController],
      providers: [PasarelaService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    pasarela = app.get(PasarelaService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('repetir la petición con la misma clave no cobra dos veces', async () => {
    const primera = await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'abc-1').send({ importe: 10 });
    const segunda = await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'abc-1').send({ importe: 10 });

    expect(primera.status).toBe(201);
    expect(segunda.status).toBe(201);
    expect(segunda.body, 'La repetición debería recibir la misma respuesta guardada que la primera.').toEqual(primera.body);
    expect(pasarela.cobros, 'La pasarela debería haber cobrado una sola vez. ¿Has añadido @Idempotent a la ruta?').toHaveLength(1);
  });

  it('la repetición se marca con Idempotent-Replayed', async () => {
    await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'abc-2').send({ importe: 10 });
    const segunda = await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'abc-2').send({ importe: 10 });

    expect(segunda.headers['idempotent-replayed'], 'La respuesta repetida debería llevar la cabecera Idempotent-Replayed: true.').toBe('true');
  });

  it('claves distintas son cobros distintos', async () => {
    await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'k-1').send({ importe: 10 });
    await request(app.getHttpServer()).post('/cobros').set('Idempotency-Key', 'k-2').send({ importe: 10 });

    expect(pasarela.cobros).toHaveLength(2);
  });

  it('sin la cabecera Idempotency-Key responde 400 y no cobra', async () => {
    const res = await request(app.getHttpServer()).post('/cobros').send({ importe: 10 });

    expect(res.status, 'Sin clave de idempotencia la ruta debería responder 400 (usa required: true).').toBe(400);
    expect(res.body.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
    expect(pasarela.cobros).toHaveLength(0);
  });
});
