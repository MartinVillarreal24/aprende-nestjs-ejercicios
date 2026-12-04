import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, configurarApp } from './app.js';

describe('ip-tras-el-proxy', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('toma la IP del cliente de X-Forwarded-For', async () => {
    const res = await request(app.getHttpServer())
      .get('/ip')
      .set('X-Forwarded-For', '203.0.113.9');

    expect(
      res.body.ip,
      'Con un proxy delante, @Ip() debería devolver 203.0.113.9 (la dirección que el proxy anotó). Express solo lo hace si confía en el proxy: "trust proxy".',
    ).toBe('203.0.113.9');
  });

  it('no se deja engañar por direcciones añadidas por el cliente', async () => {
    const res = await request(app.getHttpServer())
      .get('/ip')
      .set('X-Forwarded-For', '1.1.1.1, 203.0.113.9');

    expect(
      res.body.ip,
      'Solo hay un proxy de confianza: la dirección válida es la última de la lista (203.0.113.9), no la primera (1.1.1.1). Confía en un salto, no en "true".',
    ).toBe('203.0.113.9');
  });
});
