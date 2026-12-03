import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { AppService } from './app.service.js';

describe('nombre-desde-config', () => {
  let app: INestApplication;

  const arrancar = async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    return moduleRef;
  };

  beforeEach(() => {
    delete process.env.APP_NAME;
    delete process.env.API_KEY;
  });

  afterEach(async () => {
    delete process.env.APP_NAME;
    delete process.env.API_KEY;
    await app?.close();
  });

  it('el saludo usa APP_NAME de la configuración', async () => {
    process.env.APP_NAME = 'Pichón';
    await arrancar();

    const res = await request(app.getHttpServer()).get('/');

    expect(res.text, 'Con APP_NAME=Pichón, GET / debería devolver "Hola desde Pichón". Lee el valor con ConfigService, no escribas el nombre a mano.').toBe('Hola desde Pichón');
  });

  it('sin APP_NAME el saludo usa "Nest" como valor por defecto', async () => {
    await arrancar();

    const res = await request(app.getHttpServer()).get('/');

    expect(res.text, 'Sin APP_NAME, GET / debería devolver "Hola desde Nest". El segundo argumento de get() es el valor por defecto.').toBe('Hola desde Nest');
  });

  it('claveDeApi() devuelve API_KEY y falla si no existe', async () => {
    process.env.API_KEY = 'abc-123';
    const moduleRef = await arrancar();
    const servicio = moduleRef.get(AppService);

    expect(servicio.claveDeApi(), 'Con API_KEY=abc-123, claveDeApi() debería devolver "abc-123".').toBe('abc-123');

    delete process.env.API_KEY;

    expect(
      () => servicio.claveDeApi(),
      'Sin API_KEY, claveDeApi() debería lanzar un error. Usa getOrThrow() en lugar de get().',
    ).toThrow(/API_KEY/);
  });
});
