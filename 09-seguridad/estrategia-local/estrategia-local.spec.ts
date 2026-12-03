import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('estrategia-local', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const login = (body: object) => request(app.getHttpServer()).post('/login').send(body);

  it('acepta el email y la contraseña correctos', async () => {
    const res = await login({ email: 'ana@ejemplo.com', password: 'secreto123' });

    expect(res.status, 'Con datos correctos debería responder 200 (¿le dijiste a la estrategia que el campo se llama "email"?).').toBe(200);
    expect(res.body, 'Debería devolver el usuario sin la contraseña.').toEqual({ id: 1, email: 'ana@ejemplo.com' });
  });

  it('rechaza una contraseña incorrecta', async () => {
    const res = await login({ email: 'ana@ejemplo.com', password: 'mala' });

    expect(res.status, 'Una contraseña incorrecta debería dar 401.').toBe(401);
  });

  it('rechaza un email desconocido', async () => {
    const res = await login({ email: 'nadie@ejemplo.com', password: 'secreto123' });

    expect(res.status, 'Un email desconocido debería dar 401.').toBe(401);
  });
});
