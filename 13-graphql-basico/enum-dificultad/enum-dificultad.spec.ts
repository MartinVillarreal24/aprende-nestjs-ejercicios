import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('enum-dificultad', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). Registra el enum con registerEnumType(Dificultad, { name: 'Dificultad' }).`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('el cliente ve los nombres del enum, no los valores internos', async () => {
    const res = await consulta('{ platos { nombre dificultad } }');

    expect(res.body.data?.platos.map((p: { dificultad: string }) => p.dificultad), 'La dificultad debería llegar como FACIL, MEDIA y DIFICIL.').toEqual(['FACIL', 'MEDIA', 'DIFICIL']);
  });

  it('el argumento acepta el nombre del enum y filtra', async () => {
    const res = await consulta('{ platos(dificultad: DIFICIL) { nombre } }');

    expect(res.body.data?.platos, 'platos(dificultad: DIFICIL) debería devolver solo el soufflé.').toEqual([{ nombre: 'Soufflé' }]);
  });

  it('un valor que no existe se rechaza', async () => {
    const res = await consulta('{ platos(dificultad: ENORME) { nombre } }');

    expect(res.body.errors?.[0]?.message, 'ENORME no es un valor del enum: GraphQL debería rechazarlo.').toContain('ENORME');
  });
});
