import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('contexto-ruta-publica', () => {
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

  it('las rutas normales siguen exigiendo X-Usuario', async () => {
    const sin = await request(app.getHttpServer()).get('/cuenta');
    const con = await request(app.getHttpServer()).get('/cuenta').set('X-Usuario', 'ana');

    expect(sin.status, 'GET /cuenta sin X-Usuario debería dar 403.').toBe(403);
    expect(con.status, 'GET /cuenta con X-Usuario debería dar 200.').toBe(200);
  });

  it('una ruta marcada con @Publica() no pide X-Usuario', async () => {
    const res = await request(app.getHttpServer()).get('/cuenta/bienvenida');

    expect(res.status, 'GET /cuenta/bienvenida debería dar 200 sin cabecera: lee la marca con this.reflector.getAllAndOverride(Publica, [...]).').toBe(200);
  });

  it('un controlador marcado como público abre todas sus rutas', async () => {
    const res = await request(app.getHttpServer()).get('/ayuda');

    expect(res.status, 'GET /ayuda debería dar 200: busca la marca también en context.getClass().').toBe(200);
  });
});
