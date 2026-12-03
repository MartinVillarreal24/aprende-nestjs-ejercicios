import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-esquema-propio', () => {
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

  it('un cuerpo válido llega limpio al controlador', async () => {
    const res = await request(app.getHttpServer()).post('/usuarios').send({ nombre: '  Ana ', edad: 30 });

    expect(res.status, 'Un cuerpo válido debería responder 201.').toBe(201);
    expect(res.body, 'El controlador debería recibir el valor que devuelve el esquema: { nombre: "Ana", edad: 30 }.').toEqual({ nombre: 'Ana', edad: 30 });
  });

  it('un cuerpo inválido da 400 con la lista de errores', async () => {
    const res = await request(app.getHttpServer()).post('/usuarios').send({ nombre: '', edad: -1 });

    expect(res.status, 'Un cuerpo inválido debería dar 400: lanza BadRequestException cuando el esquema devuelve errores.').toBe(400);
    expect(res.body.message, 'El mensaje debería ser "Datos inválidos".').toBe('Datos inválidos');
    expect(res.body.errores, 'El cuerpo debería incluir el arreglo errores que devolvió el esquema (dos errores aquí).').toHaveLength(2);
  });
});
