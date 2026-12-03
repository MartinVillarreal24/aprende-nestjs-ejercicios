import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-error-personalizado', () => {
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

  it('un estado válido pasa', async () => {
    const res = await request(app.getHttpServer()).get('/tareas?estado=hecha');

    expect(res.body, 'GET /tareas?estado=hecha debería devolver { estado: "hecha" }.').toEqual({ estado: 'hecha' });
  });

  it('un estado inválido da 400 con tu mensaje', async () => {
    const res = await request(app.getHttpServer()).get('/tareas?estado=otro');

    expect(res.status, 'GET /tareas?estado=otro debería dar 400.').toBe(400);
    expect(res.body.message, 'El mensaje debería ser "Estado inválido: usa pendiente o hecha". Pásalo con la opción exceptionFactory de ParseEnumPipe.').toBe('Estado inválido: usa pendiente o hecha');
  });
});
