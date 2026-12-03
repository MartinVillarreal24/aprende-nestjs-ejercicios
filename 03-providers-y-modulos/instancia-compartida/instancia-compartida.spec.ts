import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('instancia-compartida', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('los dos controladores suman sobre el mismo contador', async () => {
    const servidor = app.getHttpServer();
    const a1 = await request(servidor).get('/a');
    const b1 = await request(servidor).get('/b');
    const a2 = await request(servidor).get('/a');

    expect(a1.body, 'La primera llamada a GET /a debería devolver { cuenta: 1 }.').toEqual({ cuenta: 1 });
    expect(
      b1.body,
      'GET /b debería continuar la cuenta (2): ControladorB debe recibir el ContadorService de Nest, no crear el suyo con new.',
    ).toEqual({ cuenta: 2 });
    expect(a2.body, 'La tercera llamada debería devolver { cuenta: 3 }.').toEqual({ cuenta: 3 });
  });
});
