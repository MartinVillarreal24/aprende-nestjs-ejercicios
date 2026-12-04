import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('validar-entrada', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const registrar = (nombre: string, edad: number, correo: string) =>
    request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: 'mutation Registrar($datos: NuevoUsuarioInput!) { registrar(datos: $datos) { nombre } }',
        variables: { datos: { nombre, edad, correo } },
      });

  const mensajes = (res: { body: { errors?: Array<{ extensions?: { originalError?: { message?: string[] } } }> } }) =>
    (res.body.errors?.[0]?.extensions?.originalError?.message ?? []).join(' | ');

  it('acepta datos válidos', async () => {
    const res = await registrar('Marina', 30, 'marina@ejemplo.com');

    expect(res.body.data?.registrar, 'Datos válidos deberían registrarse y devolver el nombre.').toEqual({ nombre: 'Marina' });
  });

  it('rechaza un nombre demasiado corto', async () => {
    const res = await registrar('Al', 30, 'al@ejemplo.com');

    expect(mensajes(res), 'Un nombre de 2 letras debería fallar: añade @Length(3, 20) al campo nombre.').toContain('nombre');
  });

  it('rechaza un nombre demasiado largo', async () => {
    const res = await registrar('N'.repeat(21), 30, 'largo@ejemplo.com');

    expect(mensajes(res), 'Un nombre de 21 letras debería fallar: @Length(3, 20) también pone el máximo.').toContain('nombre');
  });

  it('rechaza a los menores de edad', async () => {
    const res = await registrar('Marina', 17, 'marina@ejemplo.com');

    expect(mensajes(res), 'Con 17 años debería fallar: usa @Min(18) en edad.').toContain('edad');
  });

  it('rechaza un correo que no lo es', async () => {
    const res = await registrar('Marina', 30, 'sin-arroba');

    expect(mensajes(res), 'Un correo sin @ debería fallar: usa @IsEmail() en correo.').toContain('correo');
  });
});
