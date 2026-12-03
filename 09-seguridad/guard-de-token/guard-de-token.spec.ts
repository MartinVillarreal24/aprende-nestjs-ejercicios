import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-de-token', () => {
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

  it('deja pasar las rutas públicas sin token', async () => {
    const res = await request(app.getHttpServer()).get('/salud');

    expect(res.status, 'Una ruta marcada con @Public() debería responder 200 sin token.').toBe(200);
  });

  it('rechaza una ruta privada sin token', async () => {
    const res = await request(app.getHttpServer()).get('/perfil');

    expect(res.status, 'Sin cabecera Authorization una ruta privada debería responder 401.').toBe(401);
  });

  it('rechaza un token inválido o de otro tipo', async () => {
    const server = app.getHttpServer();
    const bad = await request(server).get('/perfil').set('Authorization', 'Bearer no-es-un-token');
    const token = await jwt.signAsync({ sub: 1 });
    const basic = await request(server).get('/perfil').set('Authorization', `Basic ${token}`);

    expect(bad.status, 'Un token que no se puede verificar debería dar 401.').toBe(401);
    expect(basic.status, 'Solo se acepta el esquema "Bearer".').toBe(401);
  });

  it('rechaza un token caducado', async () => {
    const expired = await jwt.signAsync({ sub: 1 }, { expiresIn: -10 });
    const res = await request(app.getHttpServer()).get('/perfil').set('Authorization', `Bearer ${expired}`);

    expect(res.status, 'Un token caducado debería dar 401.').toBe(401);
  });

  it('acepta un token válido y deja el payload en request.user', async () => {
    const token = await jwt.signAsync({ sub: 42 });
    const res = await request(app.getHttpServer()).get('/perfil').set('Authorization', `Bearer ${token}`);

    expect(res.status, 'Un token válido debería dar 200.').toBe(200);
    expect(res.body, 'El controlador debería ver el payload en request.user.').toEqual({ sub: 42 });
  });
});
