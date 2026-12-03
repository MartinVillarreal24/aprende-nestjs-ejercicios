import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('contexto-permisos-sumados', () => {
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

  it('leer pide el permiso del controlador', async () => {
    const sin = await request(app.getHttpServer()).get('/documentos');
    const con = await request(app.getHttpServer()).get('/documentos').set('X-Permisos', 'leer');

    expect(sin.status, 'GET /documentos sin permisos debería dar 403.').toBe(403);
    expect(con.status, 'GET /documentos con X-Permisos: leer debería dar 200.').toBe(200);
  });

  it('crear pide los permisos del controlador Y los del método', async () => {
    const soloEscribir = await request(app.getHttpServer()).post('/documentos').set('X-Permisos', 'escribir');
    const ambos = await request(app.getHttpServer()).post('/documentos').set('X-Permisos', 'leer,escribir');

    expect(soloEscribir.status, 'POST /documentos con solo "escribir" debería dar 403: el controlador también exige "leer". getAllAndOverride se queda con uno solo; necesitas el que junta los dos.').toBe(403);
    expect(ambos.status, 'POST /documentos con "leer,escribir" debería dar 201.').toBe(201);
  });
});
