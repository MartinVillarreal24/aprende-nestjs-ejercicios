import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-global-sesion', () => {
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

  it('todas las rutas exigen X-Usuario', async () => {
    const perfil = await request(app.getHttpServer()).get('/perfil');
    const ajustes = await request(app.getHttpServer()).get('/ajustes');

    expect(perfil.status, 'GET /perfil sin X-Usuario debería dar 403: registra SesionGuard con APP_GUARD.').toBe(403);
    expect(ajustes.status, 'GET /ajustes sin X-Usuario debería dar 403 también: el guard es global, no de un controlador.').toBe(403);
  });

  it('con la cabecera, las rutas responden', async () => {
    const perfil = await request(app.getHttpServer()).get('/perfil').set('X-Usuario', 'ana');
    const ajustes = await request(app.getHttpServer()).get('/ajustes').set('X-Usuario', 'ana');

    expect(perfil.status, 'GET /perfil con X-Usuario debería dar 200.').toBe(200);
    expect(ajustes.status, 'GET /ajustes con X-Usuario debería dar 200.').toBe(200);
  });
});
