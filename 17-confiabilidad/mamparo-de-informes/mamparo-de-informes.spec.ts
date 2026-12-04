import { type INestApplication } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { InformesController, InformesService } from './informes.js';

describe('mamparo-de-informes', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot()],
      controllers: [InformesController],
      providers: [InformesService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('con 4 peticiones a la vez, 2 se atienden y 2 se rechazan con 503', async () => {
    const respuestas = await Promise.all(
      [1, 2, 3, 4].map(() => request(app.getHttpServer()).get('/informes/pesado')),
    );

    const estados = respuestas.map((r) => r.status).sort();
    expect(estados, 'Con un mamparo de 2 y sin cola, deberían salir dos 200 y dos 503. ¿Has añadido @Bulkhead con maxConcurrent: 2?').toEqual([200, 200, 503, 503]);
    const rechazadas = respuestas.filter((r) => r.status === 503);
    expect(rechazadas.every((r) => r.body.code === 'BULKHEAD_FULL'), 'Los rechazos deberían llevar el código BULKHEAD_FULL.').toBe(true);
  });

  it('cuando terminan, vuelve a haber hueco', async () => {
    await Promise.all([1, 2, 3].map(() => request(app.getHttpServer()).get('/informes/pesado')));

    const res = await request(app.getHttpServer()).get('/informes/pesado');

    expect(res.status, 'Pasado el atasco, una petición nueva debería atenderse con 200.').toBe(200);
  });

  it('una sola petición no se ve afectada', async () => {
    const res = await request(app.getHttpServer()).get('/informes/pesado');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ informe: 'listo' });
  });
});
