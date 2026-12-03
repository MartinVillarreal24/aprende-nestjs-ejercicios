import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('buscar-productos: GET /catalogo', () => {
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

  const nombres = (cuerpo: { nombre: string }[]) => cuerpo.map((producto) => producto.nombre);

  it('sin parámetros devuelve todos los productos', async () => {
    const res = await request(app.getHttpServer()).get('/catalogo');

    expect(res.status, 'GET /catalogo debería responder con estado 200.').toBe(200);
    expect(res.body, 'Sin parámetros debería devolver los cuatro productos.').toHaveLength(4);
  });

  it('filtra por categoría', async () => {
    const res = await request(app.getHttpServer()).get('/catalogo?categoria=bolsos');

    expect(nombres(res.body), 'GET /catalogo?categoria=bolsos debería devolver solo Mochila y Estuche.').toEqual([
      'Mochila',
      'Estuche',
    ]);
  });

  it('filtra por precio máximo comparando números', async () => {
    const res = await request(app.getHttpServer()).get('/catalogo?maximo=6');

    expect(
      nombres(res.body),
      'GET /catalogo?maximo=6 debería devolver Cuaderno, Lápiz y Estuche. Recuerda que `maximo` llega como texto: conviértelo con Number().',
    ).toEqual(['Cuaderno', 'Lápiz', 'Estuche']);
  });

  it('combina categoría y precio máximo', async () => {
    const res = await request(app.getHttpServer()).get('/catalogo?categoria=bolsos&maximo=10');

    expect(nombres(res.body), 'GET /catalogo?categoria=bolsos&maximo=10 debería devolver solo Estuche.').toEqual(['Estuche']);
  });
});
