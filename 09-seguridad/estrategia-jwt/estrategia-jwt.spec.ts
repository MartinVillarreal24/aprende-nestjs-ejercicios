import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('estrategia-jwt', () => {
  let app: INestApplication;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    jwt = app.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  const profile = (token?: string) => {
    const req = request(app.getHttpServer()).get('/perfil');
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  };

  it('acepta un token firmado con el secreto y entrega id y email', async () => {
    const token = await jwt.signAsync({ sub: 7, email: 'ana@ejemplo.com' });
    const res = await profile(token);

    expect(res.status, 'Un token firmado con JWT_SECRET debería dar 200.').toBe(200);
    expect(res.body, 'req.user debería ser { id, email }, con el id tomado de "sub".').toEqual({ id: 7, email: 'ana@ejemplo.com' });
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const token = await jwt.signAsync({ sub: 7, email: 'x@y.com' }, { secret: 'otro-secreto' });

    expect((await profile(token)).status, 'Un token con otra firma debería dar 401.').toBe(401);
  });

  it('rechaza un token caducado', async () => {
    const token = await jwt.signAsync({ sub: 7, email: 'x@y.com' }, { expiresIn: -10 });

    expect((await profile(token)).status, 'Un token caducado debería dar 401.').toBe(401);
  });

  it('rechaza una petición sin token', async () => {
    expect((await profile()).status, 'Sin token debería dar 401.').toBe(401);
  });
});
