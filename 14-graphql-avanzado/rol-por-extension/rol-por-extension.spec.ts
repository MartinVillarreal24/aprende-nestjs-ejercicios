import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('rol-por-extension', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string, rol?: string) => {
    const peticion = request(app.getHttpServer()).post('/graphql');
    if (rol) peticion.set('x-rol', rol);
    return peticion.send({ query });
  };

  it('un campo sin extensión sigue siendo público', async () => {
    const res = await consultar('{ cuenta { titular } }');

    expect(res.body.errors, 'titular no tiene extensión de rol: debería ser público.').toBeUndefined();
    expect(res.body.data.cuenta.titular).toBe('Marta');
  });

  it('un campo con rol exige la cabecera', async () => {
    const res = await consultar('{ cuenta { titular saldo } }');

    expect(res.body.errors?.[0]?.message, 'Sin cabecera, saldo debería fallar con "Necesitas el rol admin".').toBe('Necesitas el rol admin');
    expect(res.body.data.cuenta, 'titular debería llegar y saldo quedar en null.').toEqual({ titular: 'Marta', saldo: null });
  });

  it('cada campo compara con su propio rol', async () => {
    const res = await consultar('{ cuenta { saldo movimientos } }', 'admin');

    expect(res.body.data.cuenta.saldo, 'Con x-rol: admin se ve saldo.').toBe('1000');
    expect(res.body.data.cuenta.movimientos, 'movimientos exige "auditor", no "admin".').toBeNull();
    expect(res.body.errors, 'Solo movimientos debería dar error.').toHaveLength(1);
  });
});
