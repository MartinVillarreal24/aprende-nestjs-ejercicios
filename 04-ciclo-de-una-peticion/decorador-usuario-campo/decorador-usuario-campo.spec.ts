import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('decorador-usuario-campo', () => {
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

  it('sin argumento entrega el usuario completo', async () => {
    const res = await request(app.getHttpServer()).get('/perfil');

    expect(res.body, 'GET /perfil debería devolver el usuario completo { nombre: "ana", rol: "admin" }.').toEqual({ nombre: 'ana', rol: 'admin' });
  });

  it('con un campo entrega solo ese campo', async () => {
    const res = await request(app.getHttpServer()).get('/perfil/rol');

    expect(res.body, 'GET /perfil/rol debería devolver { rol: "admin" }: el decorador recibe "rol" como primer argumento (data).').toEqual({ rol: 'admin' });
  });
});
