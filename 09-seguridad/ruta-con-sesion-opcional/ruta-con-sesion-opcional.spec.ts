import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtSigner } from '@nestjs/authentication';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, KEY } from './app.module.js';

describe('ruta-con-sesion-opcional', () => {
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

  it('saluda a un invitado sin token', async () => {
    const res = await request(app.getHttpServer()).get('/saludo');

    expect(res.status, 'Sin token la ruta debería responder 200 (autenticación opcional).').toBe(200);
    expect(res.body, 'El invitado debería recibir "Hola, invitado".').toEqual({ message: 'Hola, invitado' });
  });

  it('saluda por su email a quien trae un token válido', async () => {
    const res = await request(app.getHttpServer())
      .get('/saludo')
      .set('Authorization', `Bearer ${signer.sign({ sub: '1' })}`);

    expect(res.body, 'Con token válido debería recibir "Hola, <email>" (usa @CurrentUser()).').toEqual({ message: 'Hola, ana@ejemplo.com' });
  });

  it('sigue rechazando un token falso', async () => {
    const res = await request(app.getHttpServer()).get('/saludo').set('Authorization', 'Bearer falso');

    expect(res.status, 'Un token inválido sigue siendo un 401, aunque la ruta sea opcional.').toBe(401);
  });
});
