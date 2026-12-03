import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { configureApp } from './setup.js';

describe('proteccion-csrf', () => {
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

  const post = (path: string) => request(app.getHttpServer()).post(path);

  it('rechaza un POST que llega desde otro sitio', async () => {
    const res = await post('/transferencias').set('Sec-Fetch-Site', 'cross-site');

    expect(res.status, 'Un POST con Sec-Fetch-Site: cross-site debería dar 403 (app.enableCsrfProtection()).').toBe(403);
  });

  it('acepta un POST del mismo origen', async () => {
    const res = await post('/transferencias').set('Sec-Fetch-Site', 'same-origin');

    expect(res.status, 'Un POST del mismo origen debería dar 201.').toBe(201);
  });

  it('acepta el panel de administración de confianza', async () => {
    const res = await post('/transferencias').set('Origin', 'https://admin.ejemplo.com');

    expect(res.status, 'El origen https://admin.ejemplo.com debería estar en trustedOrigins.').toBe(201);
    const other = await post('/transferencias').set('Origin', 'https://malo.example');
    expect(other.status, 'Otro origen debería seguir dando 403.').toBe(403);
  });

  it('no revisa el webhook de pagos', async () => {
    const res = await post('/webhooks/pagos').set('Origin', 'https://pagos.proveedor.example');

    expect(res.status, 'POST /webhooks/pagos debería quedar excluido (exclude).').toBe(201);
  });

  it('no toca las lecturas', async () => {
    const res = await request(app.getHttpServer()).get('/saldo').set('Sec-Fetch-Site', 'cross-site');

    expect(res.status, 'Un GET no cambia nada: la protección no debería bloquearlo.').toBe(200);
  });
});
