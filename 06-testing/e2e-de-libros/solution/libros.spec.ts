import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LibrosModule } from './libros.js';

describe('Libros (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [LibrosModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /libros devuelve los tres libros', async () => {
    const res = await request(app.getHttpServer()).get('/libros');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('GET /libros?autor=Borges filtra por autor', async () => {
    const res = await request(app.getHttpServer()).get('/libros').query({ autor: 'Borges' });

    expect(res.status).toBe(200);
    expect(res.body.map((libro: { titulo: string }) => libro.titulo)).toEqual(['Ficciones', 'El Aleph']);
  });

  it('GET /libros/:id devuelve un libro', async () => {
    const res = await request(app.getHttpServer()).get('/libros/1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, titulo: 'Rayuela', autor: 'Cortázar' });
  });

  it('GET /libros/:id da 404 si no existe', async () => {
    const res = await request(app.getHttpServer()).get('/libros/99');

    expect(res.status).toBe(404);
  });

  it('GET /libros/abc da 400 porque el id no es un número', async () => {
    const res = await request(app.getHttpServer()).get('/libros/abc');

    expect(res.status).toBe(400);
  });

  it('POST /libros crea un libro y responde 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/libros')
      .send({ titulo: 'Bestiario', autor: 'Cortázar' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 4, titulo: 'Bestiario', autor: 'Cortázar' });
  });

  it('DELETE /libros/:id responde 204 y el libro desaparece', async () => {
    const borrado = await request(app.getHttpServer()).delete('/libros/2');
    const despues = await request(app.getHttpServer()).get('/libros/2');

    expect(borrado.status).toBe(204);
    expect(despues.status).toBe(404);
  });
});
