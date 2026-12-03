import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('derivar-entradas', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const camposDe = async (tipo: string): Promise<string[]> => {
    const res = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: `{ __type(name: "${tipo}") { inputFields { name } } }` });
    return res.body.data.__type.inputFields.map((campo: { name: string }) => campo.name).sort();
  };

  it('CambiarCorreoInput solo tiene correo', async () => {
    expect(await camposDe('CambiarCorreoInput'), 'Usa PickType para quedarte solo con el campo correo.').toEqual(['correo']);
  });

  it('RegistroPublicoInput no tiene rol', async () => {
    expect(
      await camposDe('RegistroPublicoInput'),
      'Usa OmitType para quitar rol y conservar correo y clave.',
    ).toEqual(['clave', 'correo']);
  });

  it('RegistroConOrigenInput junta los campos de las dos entradas', async () => {
    expect(
      await camposDe('RegistroConOrigenInput'),
      'Usa IntersectionType(RegistroInput, OrigenInput): correo, clave, rol y origen.',
    ).toEqual(['clave', 'correo', 'origen', 'rol']);
  });
});
