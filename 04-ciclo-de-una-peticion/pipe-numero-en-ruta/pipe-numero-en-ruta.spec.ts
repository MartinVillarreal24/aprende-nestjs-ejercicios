import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-numero-en-ruta', () => {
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

  it('el id llega como número y se puede sumar', async () => {
    const res = await request(app.getHttpServer()).get('/articulos/5');

    expect(res.body.id, 'El id debería ser el número 5, no el texto "5": añade ParseIntPipe al parámetro.').toBe(5);
    expect(res.body.siguiente, 'siguiente debería ser 6. Si ves "51", el id sigue siendo texto y + concatena.').toBe(6);
  });

  it('un id que no es número se rechaza con 400', async () => {
    const res = await request(app.getHttpServer()).get('/articulos/abc');

    expect(res.status, 'GET /articulos/abc debería dar 400: ParseIntPipe rechaza lo que no es un entero.').toBe(400);
  });
});
