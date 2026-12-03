import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ruta-estado: GET /estado', () => {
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

  it('responde con el JSON { ok: true }', async () => {
    const res = await request(app.getHttpServer()).get('/estado');

    expect(res.status, 'GET /estado debería responder con estado 200. Si recibes 404, la ruta aún no existe.').toBe(200);
    expect(
      res.headers['content-type'],
      'GET /estado debería responder con JSON (devuelve un objeto, no un texto).',
    ).toContain('application/json');
    expect(res.body, 'El cuerpo debería ser exactamente { ok: true }.').toEqual({ ok: true });
  });

  it('mantiene la ruta GET / como estaba', async () => {
    const res = await request(app.getHttpServer()).get('/');

    expect(res.text, 'No cambies la ruta GET /: debe seguir devolviendo "Servidor en marcha".').toBe('Servidor en marcha');
  });
});
