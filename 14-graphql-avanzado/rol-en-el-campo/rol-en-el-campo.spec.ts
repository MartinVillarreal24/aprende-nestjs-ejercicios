import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('rol-en-el-campo', () => {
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

  it('sin el rol, el campo falla pero el resto de la consulta sigue', async () => {
    const res = await consultar('{ empleados { nombre salario } }');

    expect(res.body.errors?.[0]?.message, 'Sin el rol "admin", salario debería fallar con "Necesitas el rol admin".').toBe(
      'Necesitas el rol admin',
    );
    expect(res.body.errors[0].path, 'El error debería señalar el campo salario.').toEqual(['empleados', 0, 'salario']);
    expect(res.body.data.empleados[0], 'nombre debería llegar y salario quedar en null.').toEqual({
      nombre: 'Lucía',
      salario: null,
    });
  });

  it('con el rol correcto el campo se devuelve', async () => {
    const res = await consultar('{ empleados { salario } }', 'admin');

    expect(res.body.errors, 'Con "x-rol: admin" no debería haber errores.').toBeUndefined();
    expect(res.body.data.empleados[0].salario).toBe(2400);
  });

  it('cada campo exige su propio rol', async () => {
    const res = await consultar('{ empleados { salario notas } }', 'editor');

    expect(
      res.body.data.empleados[0],
      'Con el rol "editor" deberías ver notas, pero no salario (que exige "admin").',
    ).toEqual({ salario: null, notas: 'Entrega siempre a tiempo' });
    expect(res.body.errors, 'Solo salario debería dar error.').toHaveLength(1);
  });
});
