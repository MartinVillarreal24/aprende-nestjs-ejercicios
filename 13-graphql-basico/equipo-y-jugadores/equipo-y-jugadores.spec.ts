import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('equipo-y-jugadores', () => {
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

  it('un equipo lista sus jugadores', async () => {
    const res = await consulta('{ equipo(id: "e1") { nombre jugadores { nombre } } }');

    expect(res.body.errors?.[0]?.message, 'Equipo debería tener un campo jugadores: declara un @ResolveField en el resolutor.').toBeUndefined();
    expect(res.body.data.equipo, 'Los jugadores de Halcones son Marta y Sara.').toEqual({
      nombre: 'Halcones',
      jugadores: [{ nombre: 'Marta' }, { nombre: 'Sara' }],
    });
  });

  it('cada equipo recibe solo sus jugadores', async () => {
    const res = await consulta('{ equipo(id: "e2") { jugadores { id nombre } } }');

    expect(res.body.data?.equipo?.jugadores, 'Linces solo tiene a Pablo: filtra por el id del equipo padre (@Parent).').toEqual([{ id: 'j2', nombre: 'Pablo' }]);
  });

  it('un equipo inexistente da null', async () => {
    const res = await consulta('{ equipo(id: "zz") { nombre } }');

    expect(res.body.data).toEqual({ equipo: null });
  });
});
