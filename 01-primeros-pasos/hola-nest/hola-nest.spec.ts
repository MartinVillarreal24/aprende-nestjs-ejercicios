import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('hola-nest: GET /', () => {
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

  it('responde con el texto ¡Hola, Nest!', async () => {
    const res = await request(app.getHttpServer()).get('/');

    expect(res.status, 'GET / debería responder con estado 200.').toBe(200);
    expect(
      res.text,
      'GET / debería devolver exactamente ¡Hola, Nest! (revisa app.controller.ts).',
    ).toBe('¡Hola, Nest!');
  });
});
