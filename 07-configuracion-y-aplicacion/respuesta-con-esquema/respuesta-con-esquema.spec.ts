import { Test } from '@nestjs/testing';
import { StandardSchemaSerializerInterceptor, type INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { UsersController } from './users.controller.js';

describe('respuesta-con-esquema', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalInterceptors(new StandardSchemaSerializerInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('un usuario sale con id, nombre e iniciales, y nada más', async () => {
    const res = await request(app.getHttpServer()).get('/users/uno');

    expect(res.body, 'GET /users/uno debería devolver { id, nombre, iniciales } sin password ni notaInterna.').toEqual({
      id: 1,
      nombre: 'ana',
      iniciales: 'A',
    });
  });

  it('la lista aplica el esquema a cada elemento', async () => {
    const res = await request(app.getHttpServer()).get('/users');

    expect(res.body, 'GET /users debería aplicar el esquema de UN usuario a cada elemento del arreglo.').toEqual([
      { id: 1, nombre: 'ana', iniciales: 'A' },
      { id: 2, nombre: 'luis', iniciales: 'L' },
    ]);
  });
});
