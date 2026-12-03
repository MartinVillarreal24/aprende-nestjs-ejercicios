import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('middleware-id-solicitud', () => {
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
  it('cada respuesta lleva un identificador en X-Id-Solicitud', async () => {
    const res = await request(app.getHttpServer()).get('/tareas');

    expect(res.headers['x-id-solicitud'], 'La respuesta debería llevar la cabecera X-Id-Solicitud: ponla con res.setHeader dentro del middleware.').toBeDefined();
    expect(res.headers['x-id-solicitud'], 'X-Id-Solicitud debería ser un UUID (usa randomUUID de node:crypto).').toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it('cada petición recibe un identificador distinto', async () => {
    const a = await request(app.getHttpServer()).get('/tareas');
    const b = await request(app.getHttpServer()).get('/tareas');

    expect(a.headers['x-id-solicitud'], 'Falta la cabecera X-Id-Solicitud.').toBeDefined();
    expect(a.headers['x-id-solicitud'], 'Dos peticiones no pueden compartir identificador: genera uno nuevo en cada llamada al middleware.').not.toBe(b.headers['x-id-solicitud']);
  });

  it('el middleware deja pasar la petición hasta el controlador', async () => {
    const res = await request(app.getHttpServer()).get('/tareas');

    expect(res.status, 'GET /tareas debería seguir respondiendo 200: el middleware tiene que llamar a next().').toBe(200);
    expect(res.body, 'GET /tareas debería devolver la lista del controlador.').toEqual(['Aprender middleware']);
  });
});
