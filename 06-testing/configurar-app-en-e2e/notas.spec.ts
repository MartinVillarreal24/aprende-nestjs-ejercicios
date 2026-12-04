import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { configurarApp, NotasModule } from './notas.js';

// Exercise: in the real application, main.ts calls configurarApp(app) and the
// requests go through RecortarPipe. This spec does not, and the tests fail.
// Fix it in beforeEach, without touching the tests.
describe('Notas (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [NotasModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /notas quita los espacios de los extremos del texto', async () => {
    const res = await request(app.getHttpServer()).post('/notas').send({ texto: '  Comprar pan  ' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ texto: 'Comprar pan' });
  });

  it('GET /notas lista lo que se guardó, ya recortado', async () => {
    await request(app.getHttpServer()).post('/notas').send({ texto: ' una ' });
    await request(app.getHttpServer()).post('/notas').send({ texto: 'otra  ' });

    const res = await request(app.getHttpServer()).get('/notas');

    expect(res.body).toEqual(['una', 'otra']);
  });
});
