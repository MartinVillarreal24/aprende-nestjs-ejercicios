import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ColaIndicador, ColaService, SaludController } from './cola.js';

describe('indicador-de-cola', () => {
  let app: INestApplication;
  let cola: ColaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [SaludController],
      providers: [ColaService, ColaIndicador],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    cola = app.get(ColaService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('con pocos trabajos pendientes la cola está up (200)', async () => {
    cola.pendientes = 20;

    const res = await request(app.getHttpServer()).get('/salud/cola');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.info.cola, 'El indicador debería informar de los pendientes: { status: "up", pendientes: 20 }.').toEqual({ status: 'up', pendientes: 20 });
  });

  it('con más de 100 pendientes está degraded: sigue en rotación (200) pero lo avisa', async () => {
    cola.pendientes = 500;

    const res = await request(app.getHttpServer()).get('/salud/cola');

    expect(res.status, 'Una cola degradada no debería sacar la aplicación de rotación: responde 200.').toBe(200);
    expect(res.body.status, 'El estado global debería ser "degraded".').toBe('degraded');
    expect(res.body.info.cola).toEqual({ status: 'degraded', pendientes: 500 });
  });

  it('con más de 1000 pendientes está down (503)', async () => {
    cola.pendientes = 5000;

    const res = await request(app.getHttpServer()).get('/salud/cola');

    expect(res.status, 'Con más de 1000 pendientes la comprobación debería fallar con 503.').toBe(503);
    expect(res.body.status).toBe('error');
    expect(res.body.error.cola).toEqual({ status: 'down', pendientes: 5000 });
  });

  it('los límites son estrictos: 100 sigue up y 1000 sigue degraded', async () => {
    cola.pendientes = 100;
    expect((await request(app.getHttpServer()).get('/salud/cola')).body.info.cola.status).toBe('up');

    cola.pendientes = 1000;
    expect((await request(app.getHttpServer()).get('/salud/cola')).body.info.cola.status).toBe('degraded');
  });
});
