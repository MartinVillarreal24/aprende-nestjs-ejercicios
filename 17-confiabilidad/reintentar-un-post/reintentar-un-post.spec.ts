import { type INestApplication } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AgendaService, ReservasController } from './reservas.js';

describe('reintentar-un-post', () => {
  let app: INestApplication;
  let agenda: AgendaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot({ defaults: { retry: { backoff: { delay: 5, jitter: 'none' } } } })],
      controllers: [ReservasController],
      providers: [AgendaService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    agenda = app.get(AgendaService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /reservas se recupera de dos fallos seguidos', async () => {
    agenda.fallosPendientes = 2;

    const res = await request(app.getHttpServer()).post('/reservas');

    expect(
      res.status,
      'Un @Retry en un POST no hace nada salvo que declares que repetirlo es seguro: mira la opción "idempotent".',
    ).toBe(201);
    expect(agenda.llamadas, 'La agenda debería recibir 3 llamadas: 2 fallidas y 1 buena.').toBe(3);
  });

  it('sigue limitado a 3 intentos', async () => {
    agenda.fallosPendientes = Infinity;

    const res = await request(app.getHttpServer()).post('/reservas');

    expect(res.status).toBe(500);
    expect(agenda.llamadas, 'Con una agenda caída, deberían ser exactamente 3 llamadas.').toBe(3);
  });
});
