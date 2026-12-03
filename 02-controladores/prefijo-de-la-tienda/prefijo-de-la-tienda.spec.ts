import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { configurarApp } from './configurar-app.js';

describe('prefijo-de-la-tienda: prefijo global', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('las rutas llevan el prefijo /api', async () => {
    const res = await request(app.getHttpServer()).get('/api/libros');

    expect(res.status, 'GET /api/libros debería responder con estado 200. Llama a app.setGlobalPrefix(\'api\', ...).').toBe(200);
    expect(res.body, 'GET /api/libros debería devolver la lista de libros.').toEqual(['Rayuela', 'Pedro Páramo']);
  });

  it('sin el prefijo las rutas ya no existen', async () => {
    const res = await request(app.getHttpServer()).get('/libros');

    expect(res.status, 'GET /libros debería dar 404: ahora la ruta vive en /api/libros.').toBe(404);
  });

  it('GET /salud queda fuera del prefijo', async () => {
    const res = await request(app.getHttpServer()).get('/salud');

    expect(res.status, 'GET /salud debería seguir respondiendo con estado 200. Exclúyela con la opción `exclude`.').toBe(200);
    expect(res.body, 'GET /salud debería devolver { ok: true }.').toEqual({ ok: true });
  });

  it('GET /api/salud no existe', async () => {
    const res = await request(app.getHttpServer()).get('/api/salud');

    expect(res.status, 'GET /api/salud debería dar 404: la ruta excluida no recibe el prefijo.').toBe(404);
  });
});
