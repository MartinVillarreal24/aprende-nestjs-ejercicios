import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('partido-de-liga: parámetros de ruta', () => {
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

  it('GET /equipos/:equipo devuelve el nombre recibido', async () => {
    const res = await request(app.getHttpServer()).get('/equipos/rojos');

    expect(res.status, 'GET /equipos/rojos debería responder con estado 200.').toBe(200);
    expect(res.body, 'GET /equipos/rojos debería devolver { equipo: "rojos" }. Lee el parámetro con @Param(\'equipo\').').toEqual({
      equipo: 'rojos',
    });
  });

  it('GET /equipos/:equipo/jugadores/:numero usa los dos parámetros', async () => {
    const res = await request(app.getHttpServer()).get('/equipos/azules/jugadores/10');

    expect(res.status, 'GET /equipos/azules/jugadores/10 debería responder con estado 200.').toBe(200);
    expect(
      res.body,
      'Debería devolver { equipo: "azules", numero: 10 } y `numero` debe ser un número (no el texto "10"): conviértelo con Number().',
    ).toEqual({ equipo: 'azules', numero: 10 });
  });
});
