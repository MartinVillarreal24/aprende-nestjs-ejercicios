import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('esquema-primero', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('{ libros } devuelve la lista', async () => {
    const res = await consulta('{ libros { titulo paginas } }');

    expect(res.body.errors?.[0]?.message, 'Enlaza el método libros con la consulta del esquema usando @Query("libros").').toBeUndefined();
    expect(res.body.data.libros).toEqual([
      { titulo: 'Cocina de temporada', paginas: 120 },
      { titulo: 'Pan en casa', paginas: 90 },
    ]);
  });

  it('{ libro(id) } usa el argumento', async () => {
    const res = await consulta('{ libro(id: "2") { titulo } nada: libro(id: "9") { titulo } }');

    expect(res.body.errors?.[0]?.message, 'Enlaza el método libro con @Query("libro") y recibe el argumento con @Args("id").').toBeUndefined();
    expect(res.body.data, 'libro(id: "2") debería devolver "Pan en casa" y un id desconocido, null.').toEqual({
      libro: { titulo: 'Pan en casa' },
      nada: null,
    });
  });

  it('el campo autor se resuelve desde el libro', async () => {
    const res = await consulta('{ libro(id: "1") { autor { nombre } } }');

    expect(res.body.errors?.[0]?.message, 'Enlaza autor con @ResolveField("autor") y recibe el libro con @Parent().').toBeUndefined();
    expect(res.body.data.libro.autor).toEqual({ nombre: 'Ana Ruiz' });
  });
});
