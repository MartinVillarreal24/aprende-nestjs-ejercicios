import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('carrito-por-peticion', () => {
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

  it('cada petición empieza con un carrito vacío', async () => {
    const primera = await request(app.getHttpServer()).post('/carrito/pan');
    const segunda = await request(app.getHttpServer()).post('/carrito/leche');

    expect(
      primera.body,
      'POST /carrito/pan debería devolver ["pan"].',
    ).toEqual(['pan']);
    expect(
      segunda.body,
      'POST /carrito/leche debería devolver solo ["leche"]: el carrito de la petición anterior no debe verse. Revisa el ámbito de CarritoService.',
    ).toEqual(['leche']);
  });
});
