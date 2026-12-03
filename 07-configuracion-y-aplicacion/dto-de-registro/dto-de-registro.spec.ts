import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RegisterController } from './register.controller.js';

describe('dto-de-registro', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [RegisterController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const enviar = (cuerpo: object) =>
    request(app.getHttpServer()).post('/register').send(cuerpo);

  it('acepta un registro válido, con o sin edad', async () => {
    const sinEdad = await enviar({ email: 'ana@ejemplo.com', password: 'secreta123' });
    const conEdad = await enviar({ email: 'ana@ejemplo.com', password: 'secreta123', age: 30 });

    expect(sinEdad.status, 'Un registro con email y contraseña válidos (sin edad) debería dar 201.').toBe(201);
    expect(conEdad.status, 'Un registro válido con age=30 debería dar 201.').toBe(201);
  });

  it('rechaza un email inválido', async () => {
    const res = await enviar({ email: 'no-es-un-correo', password: 'secreta123' });

    expect(res.status, 'Un email inválido debería dar 400.').toBe(400);
    expect(res.body.message, 'El mensaje debería incluir "email must be an email".').toContain('email must be an email');
  });

  it('rechaza una contraseña de menos de 8 caracteres', async () => {
    const res = await enviar({ email: 'ana@ejemplo.com', password: '1234567' });

    expect(res.status, 'Una contraseña de 7 caracteres debería dar 400.').toBe(400);
    expect(res.body.message, 'El mensaje debería hablar de la longitud de password.').toContain(
      'password must be longer than or equal to 8 characters',
    );
  });

  it('rechaza una edad menor de 18 o que no sea un número entero', async () => {
    const menor = await enviar({ email: 'ana@ejemplo.com', password: 'secreta123', age: 15 });
    const decimal = await enviar({ email: 'ana@ejemplo.com', password: 'secreta123', age: 20.5 });

    expect(menor.status, 'age=15 debería dar 400: hay que tener 18 o más.').toBe(400);
    expect(decimal.status, 'age=20.5 debería dar 400: la edad es un número entero.').toBe(400);
  });

  it('exige email y contraseña', async () => {
    const res = await enviar({});

    expect(res.status, 'Un cuerpo vacío debería dar 400.').toBe(400);
  });
});
