import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, RegistroErroresService } from './app.module.js';

describe('errores-en-plugin', () => {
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

  it('anota el error de una consulta inválida y el de un resolutor', async () => {
    await consultar('{ noExiste }');
    await consultar('{ fallar }');

    const registro = app.get(RegistroErroresService);
    expect(
      registro.mensajes,
      'El plugin debería anotar el mensaje de cada error: primero el de validación y luego el del resolutor.',
    ).toEqual(['Cannot query field "noExiste" on type "Query".', 'Fallo interno']);
  });
});
