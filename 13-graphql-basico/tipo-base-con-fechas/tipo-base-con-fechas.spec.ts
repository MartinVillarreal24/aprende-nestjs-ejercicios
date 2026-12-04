import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('tipo-base-con-fechas', () => {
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

  it('Noticia hereda id y creadoEn', async () => {
    const res = await consulta('{ noticia { id creadoEn titulo } }');

    expect(res.body.errors?.[0]?.message, 'Noticia debería tener los campos de ConFechas: hazla extender la clase base.').toBeUndefined();
    expect(res.body.data.noticia).toEqual({ id: 'n1', creadoEn: '2026-03-01T10:00:00.000Z', titulo: 'Abre la nueva biblioteca' });
  });

  it('Aviso hereda id y creadoEn', async () => {
    const res = await consulta('{ aviso { id creadoEn mensaje } }');

    expect(res.body.errors?.[0]?.message, 'Aviso también debería extender ConFechas.').toBeUndefined();
    expect(res.body.data.aviso).toEqual({ id: 'a1', creadoEn: '2026-03-02T08:30:00.000Z', mensaje: 'Cerrado el lunes' });
  });

  it('la clase base no aparece como tipo del esquema', async () => {
    const res = await consulta('{ __type(name: "ConFechas") { name } }');

    expect(res.body.data.__type, 'ConFechas no debería ser un tipo del esquema: márcala con isAbstract: true.').toBeNull();
  });
});
