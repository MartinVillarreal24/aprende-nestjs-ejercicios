import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BaseDeDatos, BaseDeDatosIndicador, SaludController } from './base.js';

describe('base-de-datos-lenta', () => {
  let app: INestApplication;
  let bd: BaseDeDatos;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [SaludController],
      providers: [BaseDeDatos, BaseDeDatosIndicador],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    bd = app.get(BaseDeDatos);
  });

  afterEach(async () => {
    await app.close();
  });

  it('una base rápida está up', async () => {
    bd.latenciaMs = 10;

    const res = await request(app.getHttpServer()).get('/salud/bd');

    expect(res.status).toBe(200);
    expect(res.body.info.bd.status).toBe('up');
  });

  it('una base que tarda más de 100 ms está degraded, pero sigue en rotación', async () => {
    bd.latenciaMs = 180;

    const res = await request(app.getHttpServer()).get('/salud/bd');

    expect(res.status, 'Lenta pero viva: debería responder 200.').toBe(200);
    expect(res.body.status, 'El estado global debería ser "degraded". ¿Has usado degradedAfter(\'100ms\')?').toBe('degraded');
    expect(res.body.info.bd.status).toBe('degraded');
  });

  it('una base que tarda más de 300 ms está down (503) y no se espera a que termine', async () => {
    bd.latenciaMs = 1500;
    const inicio = Date.now();

    const res = await request(app.getHttpServer()).get('/salud/bd');

    expect(res.status, 'Pasados 300 ms la comprobación debería darse por fallida (503). ¿Has usado withTimeout(\'300ms\')?').toBe(503);
    expect(res.body.error.bd.status).toBe('down');
    expect(Date.now() - inicio, 'La comprobación debería cortar a los 300 ms, sin esperar a la base.').toBeLessThan(1000);
  });
});
