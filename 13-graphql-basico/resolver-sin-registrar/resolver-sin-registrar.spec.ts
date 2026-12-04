import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('resolver-sin-registrar', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). Nest solo ve los resolutores que están en providers: registra HoraResolver en el módulo.`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it('{ horaDelServidor } devuelve la hora', async () => {
    const res = await request(app.getHttpServer()).post('/graphql').send({ query: '{ horaDelServidor }' });

    expect(res.body, 'La consulta { horaDelServidor } debería devolver { data: { horaDelServidor: "12:00" } }.').toEqual({
      data: { horaDelServidor: '12:00' },
    });
  });
});
