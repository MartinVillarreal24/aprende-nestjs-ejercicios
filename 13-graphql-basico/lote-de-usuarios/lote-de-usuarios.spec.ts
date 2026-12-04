import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, Tienda } from './app.module.js';

describe('lote-de-usuarios', () => {
  let app: INestApplication;
  let tienda: Tienda;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    tienda = app.get(Tienda);
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = () =>
    request(app.getHttpServer()).post('/graphql').send({ query: '{ mensajes { texto autor { nombre } } }' });

  it('cada mensaje muestra el nombre de su autor', async () => {
    const res = await consulta();

    expect(res.body.errors?.[0]?.message, 'El campo autor falló: crea el cargador en la opción context y úsalo en el resolutor.').toBeUndefined();
    expect(res.body.data.mensajes.map((m: { autor: { nombre: string } }) => m.autor.nombre)).toEqual(['Ana', 'Beto', 'Ana', 'Beto']);
  });

  it('los cuatro autores se piden en una sola consulta a la base de datos', async () => {
    tienda.consultas = 0;
    await consulta();

    expect(tienda.consultas, 'Cuatro mensajes no deberían hacer cuatro consultas: un DataLoader agrupa los ids en una sola.').toBe(1);
  });

  it('cada petición tiene su propio cargador (no se comparte la caché)', async () => {
    tienda.consultas = 0;
    await consulta();
    await consulta();

    expect(tienda.consultas, 'Dos peticiones deberían hacer una consulta cada una: crea el DataLoader dentro de context, no una sola vez.').toBe(2);
  });
});
