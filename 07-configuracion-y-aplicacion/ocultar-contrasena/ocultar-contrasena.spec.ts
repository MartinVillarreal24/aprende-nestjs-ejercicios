import { Test } from '@nestjs/testing';
import { ClassSerializerInterceptor, type INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { UsersController } from './users.controller.js';

describe('ocultar-contrasena', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('un usuario no muestra password ni notaInterna', async () => {
    const res = await request(app.getHttpServer()).get('/users/1');

    expect(res.body, 'GET /users/1 debería devolver solo { id, nombre }. Marca password y notaInterna con @Exclude().').toEqual({
      id: 1,
      nombre: 'Ana',
    });
  });

  it('la lista tampoco las muestra', async () => {
    const res = await request(app.getHttpServer()).get('/users');

    expect(res.body, 'GET /users debería devolver cada usuario solo con { id, nombre }.').toEqual([
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Luis' },
    ]);
  });
});
