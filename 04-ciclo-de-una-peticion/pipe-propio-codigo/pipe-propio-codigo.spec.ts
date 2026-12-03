import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-propio-codigo', () => {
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

  it('convierte el código a mayúsculas', async () => {
    const res = await request(app.getHttpServer()).get('/aeropuertos?codigo=eze');

    expect(res.body, 'GET /aeropuertos?codigo=eze debería devolver { codigo: "EZE" }.').toEqual({ codigo: 'EZE' });
  });

  it('rechaza lo que no son tres letras', async () => {
    const corto = await request(app.getHttpServer()).get('/aeropuertos?codigo=ab');
    const numeros = await request(app.getHttpServer()).get('/aeropuertos?codigo=123');

    expect(corto.status, 'Un código de dos letras debería dar 400: lanza una BadRequestException.').toBe(400);
    expect(numeros.status, 'Un código con números debería dar 400.').toBe(400);
  });

  it('el mensaje de error nombra el parámetro', async () => {
    const res = await request(app.getHttpServer()).get('/aeropuertos?codigo=ab');

    expect(res.body.message, 'El mensaje debería ser "codigo debe tener exactamente tres letras": el nombre sale de metadata.data.').toBe('codigo debe tener exactamente tres letras');
  });
});
