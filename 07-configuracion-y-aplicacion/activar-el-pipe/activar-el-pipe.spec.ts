import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CatsController } from './cats.controller.js';
import { configurarApp } from './configurar-app.js';

describe('activar-el-pipe', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [CatsController],
    }).compile();
    app = moduleRef.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('acepta un gato válido', async () => {
    const res = await request(app.getHttpServer()).post('/cats').send({ nombre: 'Michi', edad: 3 });

    expect(res.status, 'Un gato válido debería dar 201.').toBe(201);
    expect(res.body, 'La respuesta debería devolver el gato recibido.').toEqual({ nombre: 'Michi', edad: 3 });
  });

  it('rechaza un gato inválido con un 400', async () => {
    const res = await request(app.getHttpServer()).post('/cats').send({ nombre: '', edad: 'tres' });

    expect(
      res.status,
      'Un gato inválido debería dar 400. Sin el pipe registrado, Nest no mira el esquema y deja pasar todo.',
    ).toBe(400);
  });

  it('el mensaje de error empieza con la propiedad que falló', async () => {
    const res = await request(app.getHttpServer()).post('/cats').send({ nombre: 'Michi', edad: 'tres' });

    expect(res.body.message, 'El mensaje debería empezar con "edad: ".').toEqual([expect.stringMatching(/^edad: /)]);
  });
});
