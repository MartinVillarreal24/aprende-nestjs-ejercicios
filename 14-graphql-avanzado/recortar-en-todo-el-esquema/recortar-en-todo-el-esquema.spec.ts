import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('recortar-en-todo-el-esquema', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('recorta los textos de todos los tipos y deja los números', async () => {
    const res = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ productos { titulo unidades categoria { nombre } } }' });

    expect(res.body.errors, 'La consulta no debería devolver errores.').toBeUndefined();
    expect(
      res.body.data.productos[0],
      'El título y el nombre de la categoría deberían llegar sin espacios sobrantes, y unidades seguir siendo un número.',
    ).toEqual({ titulo: 'Cuaderno rayado', unidades: 4, categoria: { nombre: 'Papelería' } });
  });
});
