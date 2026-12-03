import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { AppService } from './app.service.js';

describe('servicio-saludo', () => {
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

  it('el servicio compone el saludo con el nombre', () => {
    const servicio = new AppService();

    expect(servicio.saludar('Ana'), 'saludar("Ana") debería devolver "¡Hola, Ana!".').toBe('¡Hola, Ana!');
    expect(servicio.saludar('Luis'), 'saludar("Luis") debería devolver "¡Hola, Luis!": usa el parámetro, no un nombre fijo.').toBe('¡Hola, Luis!');
  });

  it('GET / devuelve el saludo que arma el servicio', async () => {
    const res = await request(app.getHttpServer()).get('/');

    expect(res.text, 'GET / debería devolver "¡Hola, Nest!" (el controlador ya llama al servicio con "Nest").').toBe('¡Hola, Nest!');
  });
});
