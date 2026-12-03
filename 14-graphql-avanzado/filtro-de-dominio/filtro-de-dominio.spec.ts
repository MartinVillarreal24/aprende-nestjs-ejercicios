import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('filtro-de-dominio', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string, cabeceras: Record<string, string> = {}) =>
    request(app.getHttpServer()).post('/graphql').set(cabeceras).send({ query });

  it('convierte el error de dominio en un error GraphQL con código', async () => {
    const res = await consultar('mutation { retirar(monto: 500) { saldo } }');

    expect(res.body.errors?.[0]?.message, 'El mensaje debería conservarse: "Saldo insuficiente".').toBe('Saldo insuficiente');
    expect(res.body.errors[0].extensions.code, 'extensions.code debería ser SALDO_INSUFICIENTE.').toBe('SALDO_INSUFICIENTE');
    expect(res.body.errors[0].extensions.campo, 'extensions.campo debería ser el nombre del campo: retirar.').toBe('retirar');
  });

  it('un retiro válido sigue funcionando', async () => {
    const res = await consultar('mutation { retirar(monto: 30) { saldo } }');

    expect(res.body.data.retirar.saldo).toBe(70);
  });

  it('otros errores no se tocan', async () => {
    const res = await consultar('mutation { fallar { saldo } }');

    expect(res.body.errors?.[0]?.message).toBe('Algo se rompió');
    expect(
      res.body.errors[0].extensions.code,
      'Un error que no es de dominio no debería llevar el código SALDO_INSUFICIENTE.',
    ).not.toBe('SALDO_INSUFICIENTE');
  });
});
