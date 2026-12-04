import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('campo-obsoleto', () => {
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

  it('telefonoViejo está marcado como obsoleto con su motivo', async () => {
    const res = await consulta('{ __type(name: "Contacto") { fields(includeDeprecated: true) { name isDeprecated deprecationReason } } }');
    const campos = res.body.data.__type.fields;
    const viejo = campos.find((f: { name: string }) => f.name === 'telefonoViejo');

    expect(viejo.isDeprecated, 'telefonoViejo debería estar obsoleto: usa la opción deprecationReason de @Field.').toBe(true);
    expect(viejo.deprecationReason, 'El motivo debería ser "Usa telefono".').toBe('Usa telefono');
  });

  it('los otros campos no están obsoletos', async () => {
    const res = await consulta('{ __type(name: "Contacto") { fields(includeDeprecated: true) { name isDeprecated } } }');
    const obsoletos = res.body.data.__type.fields.filter((f: { isDeprecated: boolean }) => f.isDeprecated).map((f: { name: string }) => f.name);

    expect(obsoletos, 'Solo telefonoViejo debería estar obsoleto.').toEqual(['telefonoViejo']);
  });

  it('el campo obsoleto sigue funcionando', async () => {
    const res = await consulta('{ contacto { telefonoViejo } }');

    expect(res.body.data?.contacto.telefonoViejo, 'Un campo obsoleto sigue respondiendo: debería devolver "555-0100".').toBe('555-0100');
  });
});
