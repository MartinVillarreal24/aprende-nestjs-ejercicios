import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('panel-de-admin', () => {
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

  it('GET /admin/panel responde con el panel', async () => {
    const res = await request(app.getHttpServer()).get('/admin/panel');

    expect(res.status, 'GET /admin/panel debería responder con estado 200. La ruta del controlador es lo que cuenta, no la carpeta.').toBe(200);
    expect(res.text, 'GET /admin/panel debería devolver "Panel de administración".').toBe('Panel de administración');
  });

  it('la ruta antigua /panel ya no existe', async () => {
    const res = await request(app.getHttpServer()).get('/panel');

    expect(res.status, 'GET /panel debería dar 404 una vez movida la ruta a /admin/panel.').toBe(404);
  });
});
