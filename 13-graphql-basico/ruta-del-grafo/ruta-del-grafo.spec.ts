import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ruta-del-grafo', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde en /api/graphql', async () => {
    const res = await request(app.getHttpServer()).post('/api/graphql').send({ query: '{ manzana }' });

    expect(res.status, 'POST /api/graphql debería responder 200: configura la opción path del módulo.').toBe(200);
    expect(res.body.data, '{ manzana } debería devolver "roja".').toEqual({ manzana: 'roja' });
  });

  it('ya no responde en /graphql', async () => {
    const res = await request(app.getHttpServer()).post('/graphql').send({ query: '{ manzana }' });

    expect(res.status, 'POST /graphql debería dar 404: la dirección anterior ya no existe.').toBe(404);
  });

  it('no sirve la página de GraphiQL', async () => {
    const res = await request(app.getHttpServer()).get('/api/graphql').set('accept', 'text/html');

    expect(res.text, 'Un GET desde el navegador no debería devolver la página de GraphiQL: desactívala con graphiql: false.').not.toContain('GraphiQL');
  });

  it('el esquema está ordenado alfabéticamente', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/graphql')
      .send({ query: '{ __schema { queryType { fields { name } } } }' });
    const nombres = res.body.data?.__schema?.queryType?.fields?.map((f: { name: string }) => f.name);

    expect(nombres, 'Las consultas deberían aparecer ordenadas: banana, manzana, zanahoria (opción sortSchema).').toEqual(['banana', 'manzana', 'zanahoria']);
  });
});
