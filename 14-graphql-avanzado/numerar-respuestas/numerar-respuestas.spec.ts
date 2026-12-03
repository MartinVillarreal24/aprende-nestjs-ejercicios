import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('numerar-respuestas', () => {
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

  it('cada respuesta lleva su número en extensions.peticion', async () => {
    const primera = await consultar('{ saludo }');
    const segunda = await consultar('{ saludo }');

    expect(primera.body.data, 'La consulta debería seguir devolviendo sus datos.').toEqual({ saludo: 'hola' });
    expect(primera.body.extensions, 'La primera respuesta debería llevar extensions: { peticion: 1 }.').toEqual({ peticion: 1 });
    expect(segunda.body.extensions, 'La segunda respuesta debería llevar extensions: { peticion: 2 }.').toEqual({ peticion: 2 });
  });

  it('también numera las respuestas con errores', async () => {
    const res = await consultar('{ noExiste }');

    expect(res.body.errors, 'La consulta no válida debería devolver errores.').toBeDefined();
    expect(res.body.extensions?.peticion, 'Las respuestas con error también deberían llevar su número.').toBeTypeOf('number');
  });
});
