import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('filtro-de-no-encontrado', () => {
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

  it('un libro que existe se devuelve sin tocar', async () => {
    const res = await request(app.getHttpServer()).get('/libros/1');

    expect(res.status, 'GET /libros/1 debería seguir respondiendo 200.').toBe(200);
  });

  it('un 404 se responde con el cuerpo del filtro', async () => {
    const res = await request(app.getHttpServer()).get('/libros/9');

    expect(res.status, 'La respuesta debería conservar el estado de la excepción (404): usa exception.getStatus().').toBe(404);
    expect(res.body, 'El cuerpo debería ser { encontrado: false, mensaje: "No existe el libro 9" } (el mensaje sale de exception.message).').toEqual({
      encontrado: false,
      mensaje: 'No existe el libro 9',
    });
  });

  it('otras excepciones no pasan por el filtro', async () => {
    const res = await request(app.getHttpServer()).get('/libros/privados');

    expect(res.status, 'GET /libros/privados debería dar 403: el filtro solo captura NotFoundException.').toBe(403);
    expect(res.body, 'El 403 debería conservar el cuerpo habitual de Nest: no toques el decorador @Catch.').toEqual({ message: 'Forbidden', statusCode: 403 });
  });
});
