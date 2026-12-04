import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('directiva-minusculas', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('el campo con la directiva sale en minúsculas', async () => {
    const res = await consulta('{ usuario { login } }');

    expect(res.body.data?.usuario.login, 'login lleva @minusculas: debería devolverse como "marta_r".').toBe('marta_r');
  });

  it('los campos sin la directiva no cambian', async () => {
    const res = await consulta('{ usuario { nombre } }');

    expect(res.body.data?.usuario.nombre, 'nombre no lleva la directiva: debería seguir siendo "Marta RUIZ".').toBe('Marta RUIZ');
  });
});
