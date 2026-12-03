import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('usuario-de-la-peticion', () => {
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

  it('saluda al usuario del encabezado x-usuario', async () => {
    const ana = await request(app.getHttpServer())
      .get('/saludo')
      .set('x-usuario', 'Ana');
    const luis = await request(app.getHttpServer())
      .get('/saludo')
      .set('x-usuario', 'Luis');

    expect(
      ana.text,
      'GET /saludo con el encabezado x-usuario: Ana debería responder "Hola, Ana". Inyecta REQUEST para leer el encabezado.',
    ).toBe('Hola, Ana');
    expect(
      luis.text,
      'Cada petición trae su propio usuario: con x-usuario: Luis debería responder "Hola, Luis".',
    ).toBe('Hola, Luis');
  });

  it('sin encabezado saluda a un anónimo', async () => {
    const res = await request(app.getHttpServer()).get('/saludo');

    expect(res.text, 'Sin x-usuario debería responder "Hola, anónimo".').toBe(
      'Hola, anónimo',
    );
  });
});
