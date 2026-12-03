import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('exigir-operacion-con-nombre', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('rechaza una operación anónima con código y estado 400', async () => {
    const res = await consultar('{ saludo }');

    expect(res.status, 'Una operación sin nombre debería responder con estado HTTP 400.').toBe(400);
    expect(res.body.errors?.[0]?.message, 'El mensaje debería ser "Pon nombre a la operación".').toBe('Pon nombre a la operación');
    expect(res.body.errors[0].extensions.code, 'extensions.code debería ser OPERACION_ANONIMA.').toBe('OPERACION_ANONIMA');
    expect(res.body.data, 'Una operación rechazada no debería devolver datos.').toBeUndefined();
  });

  it('deja pasar una operación con nombre', async () => {
    const res = await consultar('query Saludar { saludo }');

    expect(res.status).toBe(200);
    expect(res.body.data, 'Una operación con nombre debería ejecutarse con normalidad.').toEqual({ saludo: 'hola' });
  });
});
