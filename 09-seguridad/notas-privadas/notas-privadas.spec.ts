import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('notas-privadas', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const as = (user: string) => ({
    post: (path: string) => request(app.getHttpServer()).post(path).set('x-user', user),
    get: (path: string) => request(app.getHttpServer()).get(path).set('x-user', user),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set('x-user', user),
  });

  it('cada persona solo lista sus notas', async () => {
    await as('ana').post('/notas').send({ text: 'de Ana' });
    await as('luis').post('/notas').send({ text: 'de Luis' });

    const res = await as('ana').get('/notas');

    expect(res.body.map((note: { text: string }) => note.text), 'Ana solo debería ver sus notas.').toEqual(['de Ana']);
  });

  it('la nota de otra persona responde 404, como si no existiera', async () => {
    const { body } = await as('ana').post('/notas').send({ text: 'privada' });

    expect((await as('ana').get(`/notas/${body.id}`)).status, 'La dueña debería verla.').toBe(200);
    expect((await as('luis').get(`/notas/${body.id}`)).status, 'Otra persona debería recibir 404.').toBe(404);
    expect((await as('luis').get('/notas/9999')).status, 'Una nota inexistente también da 404.').toBe(404);
  });

  it('nadie borra la nota de otra persona', async () => {
    const { body } = await as('ana').post('/notas').send({ text: 'a borrar' });

    expect((await as('luis').delete(`/notas/${body.id}`)).status, 'Luis no debería poder borrar la nota de Ana (404).').toBe(404);
    expect((await as('ana').get(`/notas/${body.id}`)).status, 'La nota debería seguir existiendo.').toBe(200);
    expect((await as('ana').delete(`/notas/${body.id}`)).status, 'Ana sí puede borrarla.').toBe(204);
  });
});
