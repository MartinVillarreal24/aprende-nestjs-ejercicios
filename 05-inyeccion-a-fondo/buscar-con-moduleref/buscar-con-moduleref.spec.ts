import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('buscar-con-moduleref', () => {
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

  it('despacha la tarea "pagos" al servicio de otro módulo', async () => {
    const res = await request(app.getHttpServer()).get('/despachar/pagos');

    expect(
      res.text,
      'GET /despachar/pagos debería responder "cobro hecho". Pide PagosService a ModuleRef: como está en otro módulo y no se exporta, necesitas { strict: false }.',
    ).toBe('cobro hecho');
  });

  it('una tarea desconocida sigue respondiendo "tarea desconocida"', async () => {
    const res = await request(app.getHttpServer()).get('/despachar/otra');

    expect(res.text, 'Las demás tareas no deberían cambiar.').toBe(
      'tarea desconocida',
    );
  });
});
