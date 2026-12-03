import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('iniciar-sesion-jwt', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('devuelve un token firmado con el id y el email', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@ejemplo.com', password: 'secreto123' });

    expect(res.status, 'Con datos correctos POST /auth/login debería responder 200.').toBe(200);
    const payload = await app.get(JwtService).verifyAsync(res.body.access_token);
    expect(payload.sub, 'El payload debería llevar el id del usuario en "sub".').toBe(1);
    expect(payload.email, 'El payload debería llevar el email.').toBe('ana@ejemplo.com');
    expect(payload.password, 'Nunca metas la contraseña en el token.').toBeUndefined();
  });

  it('responde 401 con una contraseña incorrecta', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@ejemplo.com', password: 'mala' });

    expect(res.status, 'Con una contraseña incorrecta debería responder 401.').toBe(401);
  });

  it('responde 401 con un email desconocido', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nadie@ejemplo.com', password: 'secreto123' });

    expect(res.status, 'Con un email que no existe debería responder 401.').toBe(401);
  });
});
