import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('valorar-receta', () => {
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

  it('una receta sin valoraciones tiene promedio null', async () => {
    const res = await consulta('{ receta(id: "r2") { promedio } }');

    expect(res.body.errors?.[0]?.message, 'Receta debería tener un campo promedio (un @ResolveField de tipo Float, nullable).').toBeUndefined();
    expect(res.body.data.receta.promedio, 'Sin valoraciones el promedio debería ser null.').toBeNull();
  });

  it('valorar guarda los puntos y el promedio los usa', async () => {
    await consulta('mutation { valorar(datos: { recetaId: "r1", puntos: 4 }) { id } }');
    const res = await consulta('mutation { valorar(datos: { recetaId: "r1", puntos: 5 }) { titulo promedio } }');

    expect(res.body.errors?.[0]?.message, 'Falta la mutación valorar(datos: ValoracionInput!).').toBeUndefined();
    expect(res.body.data.valorar, 'Con 4 y 5 puntos el promedio debería ser 4.5.').toEqual({ titulo: 'Tortilla de patatas', promedio: 4.5 });
  });

  it('rechaza puntos fuera de 1 a 5', async () => {
    const res = await consulta('mutation { valorar(datos: { recetaId: "r1", puntos: 6 }) { id } }');
    const mensajes = res.body.errors?.[0]?.extensions?.originalError?.message ?? [];

    expect(mensajes.join(' '), 'Con 6 puntos debería fallar la validación de puntos (usa @Min(1) y @Max(5)).').toContain('puntos');
  });

  it('rechaza puntos por debajo de 1', async () => {
    const res = await consulta('mutation { valorar(datos: { recetaId: "r1", puntos: 0 }) { id } }');
    const mensajes = res.body.errors?.[0]?.extensions?.originalError?.message ?? [];

    expect(mensajes.join(' '), 'Con 0 puntos debería fallar la validación de puntos (usa @Min(1)).').toContain('puntos');
  });

  it('una receta que no existe da null', async () => {
    const res = await consulta('mutation { valorar(datos: { recetaId: "nada", puntos: 3 }) { id } }');

    expect(res.body.data, 'valorar sobre una receta inexistente debería devolver null.').toEqual({ valorar: null });
  });
});
