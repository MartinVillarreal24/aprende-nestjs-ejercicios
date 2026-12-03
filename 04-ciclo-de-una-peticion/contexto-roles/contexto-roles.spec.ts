import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('contexto-roles', () => {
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

  it('un rol del controlador entra en las rutas sin @Roles propio', async () => {
    const editor = await request(app.getHttpServer()).get('/tareas').set('X-Rol', 'editor');
    const lector = await request(app.getHttpServer()).get('/tareas').set('X-Rol', 'lector');

    expect(editor.status, 'GET /tareas con X-Rol: editor debería dar 200 (el controlador admite editor y admin).').toBe(200);
    expect(lector.status, 'GET /tareas con X-Rol: lector debería dar 403.').toBe(403);
  });

  it('@Roles del método reemplaza al del controlador', async () => {
    const editor = await request(app.getHttpServer()).delete('/tareas').set('X-Rol', 'editor');
    const admin = await request(app.getHttpServer()).delete('/tareas').set('X-Rol', 'admin');

    expect(editor.status, 'DELETE /tareas con X-Rol: editor debería dar 403: el método pide solo admin. Usa getAllAndOverride con [getHandler(), getClass()].').toBe(403);
    expect(admin.status, 'DELETE /tareas con X-Rol: admin debería dar 200.').toBe(200);
  });

  it('sin @Roles en ningún nivel la ruta queda abierta', async () => {
    const res = await request(app.getHttpServer()).get('/abierto');

    expect(res.status, 'GET /abierto debería dar 200 sin cabecera: si no hay roles definidos, el guard deja pasar.').toBe(200);
  });
});
