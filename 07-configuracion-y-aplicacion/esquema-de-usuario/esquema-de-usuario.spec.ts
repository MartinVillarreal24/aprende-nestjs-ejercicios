import { Test } from '@nestjs/testing';
import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { UsersController } from './users.controller.js';

describe('esquema-de-usuario', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const crear = (cuerpo: object) => request(app.getHttpServer()).post('/users').send(cuerpo);
  const actualizar = (cuerpo: object) => request(app.getHttpServer()).patch('/users').send(cuerpo);

  it('acepta un usuario válido y limpia los espacios del nombre', async () => {
    const res = await crear({ email: 'ana@ejemplo.com', password: 'secreta123', displayName: '  Ana  ' });

    expect(res.status, 'Un usuario válido debería dar 201.').toBe(201);
    expect(res.body.displayName, 'displayName debería llegar sin espacios: "Ana". Usa trim().').toBe('Ana');
  });

  it('rechaza email inválido y contraseña corta', async () => {
    const res = await crear({ email: 'nope', password: '123' });

    expect(res.status, 'Un email inválido y una contraseña corta deberían dar 400.').toBe(400);
    expect(res.body.message, 'El mensaje debería empezar por el nombre de la propiedad: "email: ...".').toEqual(
      expect.arrayContaining([expect.stringMatching(/^email: /), expect.stringMatching(/^password: /)]),
    );
  });

  it('la contraseña necesita 8 caracteres y el nombre es opcional', async () => {
    const corta = await crear({ email: 'ana@ejemplo.com', password: '1234567' });
    const justa = await crear({ email: 'ana@ejemplo.com', password: '12345678' });

    expect(corta.status, 'Una contraseña de 7 caracteres debería dar 400: el mínimo es 8.').toBe(400);
    expect(justa.status, 'Una contraseña de 8 caracteres sin displayName debería dar 201: displayName es opcional.').toBe(201);
  });

  it('rechaza propiedades que el esquema no declara', async () => {
    const res = await crear({ email: 'ana@ejemplo.com', password: 'secreta123', rol: 'admin' });

    expect(res.status, 'Una propiedad extra ("rol") debería dar 400. Usa z.strictObject().').toBe(400);
  });

  it('PATCH acepta cambios parciales', async () => {
    const soloNombre = await actualizar({ displayName: 'Ana' });
    const vacio = await actualizar({});

    expect(soloNombre.status, 'PATCH con solo displayName debería dar 200: todo es opcional.').toBe(200);
    expect(vacio.status, 'PATCH con un cuerpo vacío debería dar 200.').toBe(200);
  });

  it('PATCH sigue validando lo que sí llega', async () => {
    const res = await actualizar({ email: 'nope' });

    expect(res.status, 'PATCH con un email inválido debería dar 400: partial() hace opcional, no permisivo.').toBe(400);
  });
});
