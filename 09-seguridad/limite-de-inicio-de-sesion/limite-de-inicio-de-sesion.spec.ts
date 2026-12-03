import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('limite-de-inicio-de-sesion', () => {
  let app: INestApplication;

  // A new app per test: the counters live in memory and start from zero.
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const statuses = async (method: 'get' | 'post', path: string, times: number) => {
    const result: number[] = [];
    for (let i = 0; i < times; i++) {
      result.push((await request(app.getHttpServer())[method](path)).status);
    }
    return result;
  };

  it('las rutas normales aceptan 5 peticiones por minuto', async () => {
    expect(await statuses('get', '/productos', 6), 'La sexta petición en un minuto debería ser un 429.').toEqual([200, 200, 200, 200, 200, 429]);
  });

  it('el inicio de sesión solo acepta 3 intentos por minuto', async () => {
    expect(await statuses('post', '/login', 4), 'El cuarto intento debería ser un 429 (usa @Throttle en la ruta).').toEqual([200, 200, 200, 429]);
  });

  it('el límite de una ruta no gasta el de otra', async () => {
    await statuses('post', '/login', 4);

    expect((await request(app.getHttpServer()).get('/productos')).status, 'Agotar /login no debería afectar a /productos.').toBe(200);
  });

  it('avisa cuánto falta para volver a intentar', async () => {
    await statuses('post', '/login', 3);
    const res = await request(app.getHttpServer()).post('/login');

    expect(res.headers['retry-after'], 'Una respuesta 429 trae la cabecera Retry-After con los segundos que faltan.').toBe('60');
  });
});
