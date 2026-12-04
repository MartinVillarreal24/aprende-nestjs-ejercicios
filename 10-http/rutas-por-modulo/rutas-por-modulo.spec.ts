import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('rutas-por-modulo: AppModule', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['/panel/resumen', 'resumen del panel'],
    ['/panel/informes/ventas/hoy', 'ventas de hoy'],
    ['/panel/almacen/existencias', 'existencias'],
  ])('GET %s', async (ruta, esperado) => {
    const res = await request(app.getHttpServer()).get(ruta);
    expect(res.status, `GET ${ruta} debería responder 200. Registra los módulos con RouterModule.register([...]) en los imports de AppModule.`).toBe(200);
    expect(res.text).toBe(esperado);
  });

  it('las rutas sin prefijo dejan de existir', async () => {
    const res = await request(app.getHttpServer()).get('/ventas/hoy');
    expect(res.status, 'Con RouterModule el prefijo del módulo se suma: /ventas/hoy ya no debería existir.').toBe(404);
  });
});
