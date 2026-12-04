import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import { signWebhook } from '@nestjs/webhooks/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ReceptoresModule, SECRETO_NUEVO, SECRETO_REPOS, SECRETO_VIEJO, recibidos } from './receptores.module.js';

describe('rotar-secreto: ReceptoresModule', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      app = await NestFactory.create(ReceptoresModule, { logger: false, rawBody: true });
      await app.init();
    } catch (error) {
      const primera = String((error as Error).message).split('\n')[0];
      expect.fail(`La aplicación no arranca: cada ruta con @VerifyWebhook necesita su receptor registrado. ${primera}`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  beforeEach(() => {
    recibidos.length = 0;
  });

  it('acepta pagos firmados con el secreto nuevo', async () => {
    const { body, headers } = signWebhook({ scheme: 'standard', secret: SECRETO_NUEVO, payload: { orderId: 'N-1' } });
    const res = await request(app.getHttpServer()).post('/webhooks/pagos').set(headers).send(body);
    expect(res.status).toBe(200);
    expect(recibidos).toEqual(['pagos:N-1']);
  });

  it('sigue aceptando pagos firmados con el secreto viejo durante la rotación', async () => {
    const { body, headers } = signWebhook({ scheme: 'standard', secret: SECRETO_VIEJO, payload: { orderId: 'V-1' } });
    const res = await request(app.getHttpServer()).post('/webhooks/pagos').set(headers).send(body);
    expect(res.status, 'El secreto de un receptor puede ser una lista: todos los secretos se prueban.').toBe(200);
    expect(recibidos).toEqual(['pagos:V-1']);
  });

  it('rechaza un secreto desconocido', async () => {
    const otro = `whsec_${Buffer.from('un-secreto-que-nadie-conoce-xyz').toString('base64')}`;
    const { body, headers } = signWebhook({ scheme: 'standard', secret: otro, payload: { orderId: 'X-1' } });
    const res = await request(app.getHttpServer()).post('/webhooks/pagos').set(headers).send(body);
    expect(res.status).toBe(401);
    expect(recibidos).toEqual([]);
  });

  it('verifica los webhooks del repositorio con el esquema de GitHub', async () => {
    const { body, headers } = signWebhook({ scheme: 'github', secret: SECRETO_REPOS, payload: { action: 'opened' } });
    const res = await request(app.getHttpServer()).post('/webhooks/repos').set(headers).send(body);
    expect(res.status, 'Registra un receptor llamado "repos" con scheme: \'github\' y SECRETO_REPOS.').toBe(200);
    expect(recibidos).toEqual(['repos:opened']);
  });
});
