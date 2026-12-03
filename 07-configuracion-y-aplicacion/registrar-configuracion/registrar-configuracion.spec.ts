import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// COLOR exists in the environment before the module file is evaluated (the
// moment ConfigModule.forRoot() reads config.env), so it must win over the file.
process.env.COLOR = 'rojo';
const { AppModule } = await import('./app.module.js');

describe('registrar-configuracion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const primera = String((error as Error).message).split('\n')[0];
      expect.fail(
        `La aplicación no arrancó. Falta registrar ConfigModule en AppModule. Nest dice: ${primera}`,
      );
    }
  });

  afterAll(async () => {
    delete process.env.COLOR;
    await app?.close();
  });

  it('lee las variables del archivo config.env', async () => {
    const res = await request(app.getHttpServer()).get('/');

    expect(res.text, 'GET / debería devolver "Hola desde el archivo", el valor de SALUDO en config.env. Revisa envFilePath.').toBe('Hola desde el archivo');
  });

  it('una variable del entorno gana sobre la del archivo', async () => {
    const res = await request(app.getHttpServer()).get('/color');

    expect(res.text, 'Con COLOR=rojo en el entorno, GET /color debería devolver "rojo" aunque config.env diga "azul".').toBe('rojo');
  });
});
