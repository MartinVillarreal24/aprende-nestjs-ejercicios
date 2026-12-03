import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('enmascarar-correo', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) =>
    request(app.getHttpServer()).post('/graphql').send({ query });

  it('enmascara el correo y deja el resto intacto', async () => {
    const res = await consultar('{ usuarios { id nombre correo } }');

    expect(res.body.errors, 'La consulta no debería devolver errores.').toBeUndefined();
    expect(
      res.body.data.usuarios[0].correo,
      'El correo de ana.perez@correo.com debería verse como an***@correo.com: dos letras, "***" y el dominio.',
    ).toBe('an***@correo.com');
    expect(res.body.data.usuarios[0].nombre, 'El nombre no debe cambiar.').toBe('Ana');
  });

  it('funciona con una parte local de una sola letra', async () => {
    const res = await consultar('{ usuarios { correo } }');

    expect(
      res.body.data.usuarios[1].correo,
      'b@mail.org debería verse como b***@mail.org (si hay menos de dos letras, usa las que haya).',
    ).toBe('b***@mail.org');
  });
});
