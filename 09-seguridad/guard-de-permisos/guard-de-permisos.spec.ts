import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-de-permisos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const call = (method: 'get' | 'post' | 'delete', permissions?: string) => {
    const req = request(app.getHttpServer())[method]('/archivos');
    return permissions ? req.set('x-permissions', permissions) : req;
  };

  it('deja pasar las rutas sin permisos requeridos', async () => {
    expect((await call('get')).status, 'Una ruta sin @RequirePermissions debería responder 200.').toBe(200);
  });

  it('exige el permiso y dice cuál falta', async () => {
    const denied = await call('post', 'files:read');

    expect(denied.status, 'Sin el permiso la respuesta debería ser 403.').toBe(403);
    expect(denied.body.message, 'El mensaje debería nombrar el permiso que falta.').toBe('Te falta el permiso: files:write');
    expect((await call('post', 'files:write')).status, 'Con el permiso debería pasar.').toBe(201);
  });

  it('exige todos los permisos, no solo uno', async () => {
    const partial = await call('delete', 'files:write');

    expect(partial.status, 'Con un permiso de dos, debería ser 403.').toBe(403);
    expect(partial.body.message, 'Solo debe nombrar los que faltan.').toBe('Te falta el permiso: files:delete');
    const none = await call('delete');
    expect(none.body.message, 'Si faltan varios, sepáralos con coma y espacio, en el orden de la ruta.').toBe('Te falta el permiso: files:write, files:delete');
    expect((await call('delete', 'files:delete,files:write')).status, 'Con los dos permisos debería pasar.').toBe(200);
  });
});
