import { type INestApplication } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TarifasController, TarifasService } from './tarifas.js';

describe('tarifa-de-respaldo', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot()],
      controllers: [TarifasController],
      providers: [TarifasService],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /tarifas/envio devuelve la tarifa plana cuando el servicio falla', async () => {
    const res = await request(app.getHttpServer()).get('/tarifas/envio');

    expect(res.status, 'Con el servicio caído, la ruta debería responder 200 con la tarifa de respaldo, no 500.').toBe(200);
    expect(res.body, 'La tarifa de respaldo debería ser { precio: 20, aproximado: true }.').toEqual({ precio: 20, aproximado: true });
  });

  it('GET /tarifas/pais no esconde un 404 detrás de ninguna tarifa', async () => {
    const res = await request(app.getHttpServer()).get('/tarifas/pais');

    expect(res.status, 'Un error de cliente (404) no debería sustituirse por un respaldo. Deja esa ruta sin @Fallback.').toBe(404);
  });
});
