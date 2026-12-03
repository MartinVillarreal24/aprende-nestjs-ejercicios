import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('inventario-completo: /inventario', () => {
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

  it('GET /inventario/:id devuelve un artículo', async () => {
    const res = await request(app.getHttpServer()).get('/inventario/2');

    expect(res.status, 'GET /inventario/2 debería responder con estado 200. Si recibes 404, falta la ruta con :id.').toBe(200);
    expect(res.body, 'GET /inventario/2 debería devolver { id: 2, nombre: "Tuercas", stock: 80 }.').toEqual({
      id: 2,
      nombre: 'Tuercas',
      stock: 80,
    });
  });

  it('GET /inventario/99 responde 404', async () => {
    const res = await request(app.getHttpServer()).get('/inventario/99');

    expect(res.status, 'GET /inventario/99 debería responder con 404: lanza una NotFoundException.').toBe(404);
  });

  it('POST /inventario crea un artículo con el siguiente id', async () => {
    const res = await request(app.getHttpServer()).post('/inventario').send({ nombre: 'Arandelas', stock: 40 });

    expect(res.status, 'POST /inventario debería responder con estado 201.').toBe(201);
    expect(res.body, 'Debería devolver { id: 3, nombre: "Arandelas", stock: 40 }.').toEqual({
      id: 3,
      nombre: 'Arandelas',
      stock: 40,
    });

    const lista = await request(app.getHttpServer()).get('/inventario');
    expect(lista.body, 'Después de crear, GET /inventario debería listar tres artículos.').toHaveLength(3);
  });

  it('DELETE /inventario/:id borra y responde 204', async () => {
    const res = await request(app.getHttpServer()).delete('/inventario/1');

    expect(res.status, 'DELETE /inventario/1 debería responder con estado 204.').toBe(204);

    const otra = await request(app.getHttpServer()).get('/inventario/1');
    expect(otra.status, 'Después de borrar, GET /inventario/1 debería responder 404.').toBe(404);

    const inexistente = await request(app.getHttpServer()).delete('/inventario/99');
    expect(inexistente.status, 'DELETE /inventario/99 debería responder 404 si el artículo no existe.').toBe(404);
  });
});
