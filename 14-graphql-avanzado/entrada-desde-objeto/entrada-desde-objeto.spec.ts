import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('entrada-desde-objeto', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('NuevoLibroInput tiene titulo y autor, pero no id', async () => {
    const res = await consultar('{ __type(name: "NuevoLibroInput") { inputFields { name } } }');
    const campos = res.body.data.__type.inputFields.map((campo: { name: string }) => campo.name).sort();

    expect(campos, 'NuevoLibroInput debería derivarse de Libro con OmitType quitando id: quedan autor y titulo.').toEqual([
      'autor',
      'titulo',
    ]);
  });

  it('se puede crear un libro con la entrada derivada', async () => {
    const res = await consultar('mutation { crearLibro(datos: { titulo: "Ficciones", autor: "Borges" }) { id titulo autor } }');

    expect(res.body.errors, 'La mutación debería aceptar titulo y autor.').toBeUndefined();
    expect(res.body.data.crearLibro).toEqual({ id: '1', titulo: 'Ficciones', autor: 'Borges' });
  });
});
