import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('entrada-de-edicion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('acepta cambiar solo el precio', async () => {
    const res = await consultar('mutation { actualizarProducto(cambios: { precio: 25 }) { nombre precio } }');

    expect(
      res.body.errors?.[0]?.message,
      'Actualizar solo el precio debería ser válido: ActualizarProductoInput debe tener todos los campos opcionales.',
    ).toBeUndefined();
    expect(res.body.data.actualizarProducto).toEqual({ nombre: 'Lámpara', precio: 25 });
  });

  it('acepta un objeto vacío', async () => {
    const res = await consultar('mutation { actualizarProducto(cambios: {}) { nombre } }');

    expect(res.body.errors, 'Un objeto vacío debería ser válido: no cambia nada.').toBeUndefined();
  });

  it('conserva las validaciones de la entrada original', async () => {
    const res = await consultar('mutation { actualizarProducto(cambios: { precio: -1 }) { precio } }');

    expect(res.body.errors, 'Un precio negativo debería seguir rechazándose (el decorador @Min se hereda).').toBeDefined();
    expect(JSON.stringify(res.body.errors)).toContain('precio must not be less than 0');
  });
});
