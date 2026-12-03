import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('de-express-a-nest: /tareas', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /tareas devuelve la lista inicial', async () => {
    const res = await request(app.getHttpServer()).get('/tareas');

    expect(res.status, 'GET /tareas debería responder con estado 200.').toBe(200);
    expect(res.body, 'GET /tareas debería devolver [{ id: 1, titulo: "Aprender Nest" }].').toEqual([
      { id: 1, titulo: 'Aprender Nest' },
    ]);
  });

  it('POST /tareas crea una tarea y responde 201', async () => {
    const res = await request(app.getHttpServer()).post('/tareas').send({ titulo: 'Probar Nest' });

    expect(res.status, 'POST /tareas debería responder con estado 201 (creado).').toBe(201);
    expect(res.body, 'POST /tareas debería devolver la tarea nueva: { id: 2, titulo: "Probar Nest" }.').toEqual({
      id: 2,
      titulo: 'Probar Nest',
    });

    const lista = await request(app.getHttpServer()).get('/tareas');
    expect(lista.body, 'Después del POST, GET /tareas debería incluir la tarea nueva.').toHaveLength(2);
  });
});
