import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('catalogo-libros: /libros', () => {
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

  it('GET /libros sigue devolviendo todos los libros', async () => {
    const res = await request(app.getHttpServer()).get('/libros');

    expect(res.status, 'GET /libros debería responder con estado 200.').toBe(200);
    expect(res.body, 'GET /libros debería devolver los tres libros.').toHaveLength(3);
  });

  it('GET /libros/destacados devuelve solo los destacados', async () => {
    const res = await request(app.getHttpServer()).get('/libros/destacados');

    expect(res.status, 'GET /libros/destacados debería responder con estado 200. Si recibes 404, falta la ruta en el controlador.').toBe(200);
    expect(
      res.body.map((libro: { titulo: string }) => libro.titulo),
      'GET /libros/destacados debería devolver solo "Rayuela" y "Pedro Páramo".',
    ).toEqual(['Rayuela', 'Pedro Páramo']);
  });
});
