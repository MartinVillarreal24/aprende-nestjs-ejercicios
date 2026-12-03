import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-de-roles', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const get = (path: string, roles?: string) => {
    const req = request(app.getHttpServer()).get(path);
    return roles ? req.set('x-roles', roles) : req;
  };

  it('deja pasar a quien tiene alguno de los roles del controlador', async () => {
    expect((await get('/articulos', 'editor')).status, 'Un editor debería poder listar.').toBe(200);
    expect((await get('/articulos', 'user,admin')).status, 'Basta con tener uno de los roles.').toBe(200);
  });

  it('rechaza con 403 a quien no tiene el rol', async () => {
    const res = await get('/articulos', 'user');

    expect(res.status, 'Un usuario sin rol de editor ni admin debería recibir 403.').toBe(403);
    expect(res.body.message, 'El mensaje debería ser "No tienes el rol necesario".').toBe('No tienes el rol necesario');
    expect((await get('/articulos')).status, 'Sin roles también debería ser 403.').toBe(403);
  });

  it('el rol del método manda sobre el del controlador', async () => {
    expect((await get('/articulos/estadisticas', 'editor')).status, 'Solo admin puede ver estadísticas: usa getAllAndOverride con el método primero.').toBe(403);
    expect((await get('/articulos/estadisticas', 'admin')).status, 'Un admin sí puede.').toBe(200);
  });

  it('no pide nada a las rutas sin @Roles', async () => {
    expect((await get('/abierto')).status, 'Una ruta sin @Roles debería responder 200 a cualquiera.').toBe(200);
  });
});
