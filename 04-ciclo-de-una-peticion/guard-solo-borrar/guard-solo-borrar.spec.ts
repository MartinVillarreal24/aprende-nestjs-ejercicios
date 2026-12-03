import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-solo-borrar', () => {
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

  it('listar sigue abierto a todos', async () => {
    const res = await request(app.getHttpServer()).get('/cuentas');

    expect(res.status, 'GET /cuentas debería responder 200 sin rol: el guard es solo para borrar.').toBe(200);
  });

  it('borrar sin ser administrador da 403', async () => {
    const res = await request(app.getHttpServer()).delete('/cuentas/ana').set('X-Rol', 'lector');

    expect(res.status, 'DELETE /cuentas/ana con X-Rol: lector debería dar 403: aplica AdminGuard con @UseGuards al método borrar.').toBe(403);
  });

  it('borrar como administrador funciona', async () => {
    const res = await request(app.getHttpServer()).delete('/cuentas/ana').set('X-Rol', 'admin');

    expect(res.status, 'DELETE /cuentas/ana con X-Rol: admin debería responder 200.').toBe(200);
  });
});
