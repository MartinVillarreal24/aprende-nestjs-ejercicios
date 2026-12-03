import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('visitas-compartidas', () => {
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

  it('el contador recuerda las visitas de peticiones anteriores', async () => {
    const cuentas: number[] = [];
    for (let i = 0; i < 3; i++) {
      const res = await request(app.getHttpServer()).get('/visitas');
      cuentas.push(res.body.visitas);
    }

    expect(
      cuentas,
      'Tres peticiones seguidas a GET /visitas deberían devolver 1, 2 y 3. Si siempre ves 1, Nest crea un VisitasService nuevo en cada petición: revisa su ámbito.',
    ).toEqual([1, 2, 3]);
  });
});
