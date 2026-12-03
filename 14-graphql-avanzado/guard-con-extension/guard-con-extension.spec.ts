import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-con-extension', () => {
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

  it('una consulta sin extensión es pública', async () => {
    const res = await consultar('{ publico }');

    expect(res.body.data, 'publico no exige ningún rol.').toEqual({ publico: 'para todos' });
  });

  it('una consulta con rol se rechaza sin la cabecera', async () => {
    const res = await consultar('{ secreto }');

    expect(res.body.errors?.[0]?.message, 'Sin x-rol: admin el guard debería rechazar la consulta.').toBe('Forbidden resource');
    expect(res.body.data, 'La consulta rechazada no devuelve datos.').toBeNull();
  });

  it('una consulta con rol se permite con la cabecera correcta', async () => {
    const res = await consultar('{ secreto }', 'admin');

    expect(res.body.data, 'Con x-rol: admin la consulta debería ejecutarse.').toEqual({ secreto: 'la clave' });
  });

  it('un rol distinto no sirve', async () => {
    const res = await consultar('{ secreto }', 'editor');

    expect(res.body.errors, 'El rol "editor" no es "admin".').toBeDefined();
  });
});
