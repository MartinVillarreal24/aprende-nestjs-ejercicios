import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('filtro-captura-todo', () => {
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

  it('las excepciones HTTP conservan su estado y su mensaje', async () => {
    const res = await request(app.getHttpServer()).get('/demo/mala');

    expect(res.status, 'GET /demo/mala debería dar 400.').toBe(400);
    expect(res.body, 'El cuerpo debería ser { estado: 400, mensaje: "Falta un dato" }.').toEqual({ estado: 400, mensaje: 'Falta un dato' });
  });

  it('un error cualquiera responde 500 con un mensaje genérico', async () => {
    const res = await request(app.getHttpServer()).get('/demo/rota');

    expect(res.status, 'Un Error normal debería terminar en 500. Con @Catch(HttpException) el filtro ni se entera: cámbialo para que capture todo.').toBe(500);
    expect(res.body, 'El cuerpo debería ser { estado: 500, mensaje: "Algo salió mal" }.').toEqual({ estado: 500, mensaje: 'Algo salió mal' });
  });

  it('el mensaje del error interno no se filtra al cliente', async () => {
    const res = await request(app.getHttpServer()).get('/demo/rota');

    expect(JSON.stringify(res.body), 'No devuelvas error.message de un fallo interno: puede contener datos sensibles.').not.toContain('contraseña');
  });
});
