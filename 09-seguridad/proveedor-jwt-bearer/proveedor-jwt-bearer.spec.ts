import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtSigner } from '@nestjs/authentication';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, KEY } from './app.module.js';

describe('proveedor-jwt-bearer', () => {
  let app: INestApplication;
  const signer = new JwtSigner({ key: KEY, issuer: 'https://api.ejemplo.com', audience: 'web', ttl: '15m' });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const me = (token?: string) => {
    const req = request(app.getHttpServer()).get('/me');
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  };

  it('entrega el usuario del token', async () => {
    const res = await me(signer.sign({ sub: '2' }));

    expect(res.status, 'Un token válido del usuario 2 debería dar 200.').toBe(200);
    expect(res.body, 'validate debería devolver el usuario con ese id.').toEqual({ id: '2', email: 'luis@ejemplo.com' });
  });

  it('rechaza un token de un usuario que no existe', async () => {
    const res = await me(signer.sign({ sub: '99' }));

    expect(res.status, 'Si no existe el usuario, validate devuelve null y la respuesta es 401.').toBe(401);
  });

  it('rechaza un token sin "sub" y una petición sin token', async () => {
    expect((await me(signer.sign({ otro: 1 }))).status, 'Un token sin "sub" debería dar 401.').toBe(401);
    expect((await me()).status, 'Sin token debería dar 401.').toBe(401);
  });
});
