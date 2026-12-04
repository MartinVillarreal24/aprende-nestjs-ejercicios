import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('actualizar-parcial', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('se puede enviar solo el precio', async () => {
    const res = await consulta('mutation { actualizarProducto(cambios: { precio: 10 }) { nombre precio } }');

    expect(res.body.errors?.[0]?.message, 'Los cambios deberían ser opcionales: marca los campos con { nullable: true }.').toBeUndefined();
    expect(res.body.data.actualizarProducto, 'Cambiar solo el precio debería dejar el nombre en "Taza".').toEqual({ nombre: 'Taza', precio: 10 });
  });

  it('se puede enviar solo el nombre', async () => {
    const res = await consulta('mutation { actualizarProducto(cambios: { nombre: "Vaso" }) { nombre precio } }');

    expect(res.body.errors?.[0]?.message, 'Los cambios deberían ser opcionales: marca los campos con { nullable: true }.').toBeUndefined();
    expect(res.body.data.actualizarProducto, 'Cambiar solo el nombre debería dejar el precio en 8.').toEqual({ nombre: 'Vaso', precio: 8 });
  });

  it('los campos no enviados no borran lo guardado', async () => {
    await consulta('mutation { actualizarProducto(cambios: { precio: 12 }) { precio } }');
    const res = await consulta('{ producto { nombre precio } }');

    expect(res.body.data?.producto, 'Tras actualizar el precio, el producto debería seguir llamándose "Taza" (y valer 12).').toEqual({ nombre: 'Taza', precio: 12 });
  });
});
