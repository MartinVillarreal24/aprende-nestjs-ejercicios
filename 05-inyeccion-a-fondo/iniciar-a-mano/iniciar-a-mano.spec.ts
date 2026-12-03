import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('iniciar-a-mano', () => {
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

  it('el servicio perezoso responde "listo"', async () => {
    const res = await request(app.getHttpServer()).get('/ayuda');

    expect(
      res.text,
      'GET /ayuda debería responder "listo". Nest no ejecuta onModuleInit en los módulos perezosos: llámalo tú después de cargar el módulo.',
    ).toBe('listo');
  });
});
