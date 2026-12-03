import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('controlador-sin-registrar: controladores registrados', () => {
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

  it('GET /avisos sigue funcionando', async () => {
    const res = await request(app.getHttpServer()).get('/avisos');

    expect(res.status, 'GET /avisos debería seguir respondiendo con estado 200.').toBe(200);
    expect(res.body, 'GET /avisos debería devolver la lista de avisos.').toEqual(['Hay reunión a las 10']);
  });

  it('GET /horario responde porque HorarioController está registrado', async () => {
    const res = await request(app.getHttpServer()).get('/horario');

    expect(res.status, 'GET /horario responde 404: añade HorarioController a `controllers` en @Module().').toBe(200);
    expect(res.text, 'GET /horario debería devolver "Hoy abrimos de 9 a 18".').toBe('Hoy abrimos de 9 a 18');
  });
});
