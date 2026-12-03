import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { configureApp } from './setup.js';

describe('cors-con-lista', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde a un origen de la lista y se lo comunica al navegador', async () => {
    const res = await request(app.getHttpServer()).get('/datos').set('Origin', 'https://app.ejemplo.com');

    expect(res.headers['access-control-allow-origin'], 'Activa CORS con app.enableCors({ origin: ALLOWED_ORIGINS, ... }).').toBe('https://app.ejemplo.com');
    expect(res.headers['access-control-allow-credentials'], 'Permite credenciales (cookies).').toBe('true');
  });

  it('no autoriza a un origen que no está en la lista', async () => {
    const res = await request(app.getHttpServer()).get('/datos').set('Origin', 'https://malo.example');

    expect(res.headers['access-control-allow-origin'], 'Un origen desconocido no debe recibir Access-Control-Allow-Origin.').toBeUndefined();
  });

  it('contesta bien al preflight', async () => {
    const res = await request(app.getHttpServer())
      .options('/datos')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'PATCH');

    expect(res.status, 'El preflight debería responder 204.').toBe(204);
    expect(res.headers['access-control-allow-methods'], 'Solo GET, POST y PATCH.').toBe('GET,POST,PATCH');
    expect(res.headers['access-control-max-age'], 'El navegador puede recordar el preflight 600 segundos.').toBe('600');
  });
});
