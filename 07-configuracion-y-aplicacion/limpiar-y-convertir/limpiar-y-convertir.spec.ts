import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearPipe } from './crear-pipe.js';
import { UsersController } from './users.controller.js';

describe('limpiar-y-convertir', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(crearPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rechaza propiedades que el DTO no declara', async () => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .send({ email: 'ana@ejemplo.com', nombre: 'Ana', rol: 'admin' });

    expect(res.status, 'Una propiedad extra ("rol") debería dar 400. Mira forbidNonWhitelisted.').toBe(400);
    expect(res.body.message, 'El mensaje debería ser "property rol should not exist".').toContain('property rol should not exist');
  });

  it('acepta un cuerpo válido y lo entrega como instancia del DTO', async () => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .send({ email: 'ana@ejemplo.com', nombre: 'Ana' });

    expect(res.status, 'Un cuerpo válido debería dar 201.').toBe(201);
    expect(res.body.esInstancia, 'El cuerpo debería llegar como instancia de CreateUserDto. Activa transform.').toBe(true);
  });

  it('convierte el parámetro :id a número', async () => {
    const res = await request(app.getHttpServer()).get('/users/42');

    expect(res.body.tipo, 'El parámetro id está tipado como number: debería llegar como número, no como texto. Activa transform.').toBe('number');
    expect(res.body.id, 'id debería ser 42.').toBe(42);
  });
});
