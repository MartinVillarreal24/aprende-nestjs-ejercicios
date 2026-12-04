import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('exigir-sesion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string, token?: string) => {
    const peticion = request(app.getHttpServer()).post('/graphql');
    if (token) {
      peticion.set('Authorization', `Bearer ${token}`);
    }
    return peticion.send({ query });
  };

  it('sin sesión no se puede crear una nota', async () => {
    const res = await consulta('mutation { crearNota(texto: "Hola") { id } }');

    expect(res.body.errors?.[0]?.extensions?.originalError?.statusCode, 'Sin token debería lanzarse UnauthorizedException (401).').toBe(401);
  });

  it('con sesión se crea y el dueño es quien la creó', async () => {
    const res = await consulta('mutation { crearNota(texto: "Llamar al médico") { texto dueno } }', 'token-beto');

    expect(res.body.data?.crearNota, 'Con el token de Beto, la nota debería quedar a su nombre.').toEqual({ texto: 'Llamar al médico', dueno: 'beto' });
  });

  it('sin sesión no se puede borrar', async () => {
    const res = await consulta('mutation { borrarNota(id: "n1") }');

    expect(res.body.errors?.[0]?.extensions?.originalError?.statusCode, 'Sin token borrar debería dar 401.').toBe(401);
  });

  it('solo el dueño borra su nota', async () => {
    const ajena = await consulta('mutation { borrarNota(id: "n1") }', 'token-beto');
    expect(ajena.body.errors?.[0]?.extensions?.originalError?.statusCode, 'Beto no es el dueño de n1: debería recibir ForbiddenException (403).').toBe(403);

    const propia = await consulta('mutation { borrarNota(id: "n1") }', 'token-ana');
    expect(propia.body.data, 'Ana sí es la dueña de n1: puede borrarla.').toEqual({ borrarNota: true });
  });
});
