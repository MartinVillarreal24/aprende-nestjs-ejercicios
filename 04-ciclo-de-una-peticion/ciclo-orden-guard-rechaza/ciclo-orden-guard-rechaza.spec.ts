import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule, registro } from './app.module.js';
import { orden } from './orden.js';

describe('ciclo-orden-guard-rechaza', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    registro.length = 0;
  });

  it('tu orden coincide con el de la aplicación real', async () => {
    await request(app.getHttpServer()).get('/demo?dato=hola').set('X-Bloquear', 'si');

    expect(orden, 'Tu lista "orden" no coincide con lo que ocurre cuando el guard lanza una excepción. Piensa qué piezas llegan a ejecutarse antes del guard y cuáles ya no.').toEqual(registro);
  });
});
