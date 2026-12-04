import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import session from 'express-session';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CuentaController } from './cuenta.controller.js';

@Module({ controllers: [CuentaController] })
class AppModule {}

describe('cerrar-sesion: CuentaController', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: false });
    app.use(session({ secret: 'prueba', resave: false, saveUninitialized: false }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('nadie ha entrado al principio', async () => {
    const res = await request(app.getHttpServer()).get('/yo');
    expect(res.body).toEqual({ userId: null });
  });

  it('recuerda al usuario entre peticiones', async () => {
    const agente = request.agent(app.getHttpServer());
    const entrada = await agente.post('/entrar');
    expect(entrada.body, 'POST /entrar debería devolver { ok: true }.').toEqual({ ok: true });
    const res = await agente.get('/yo');
    expect(res.body, 'Después de entrar, /yo debería devolver { userId: \'ana\' }. Guarda el valor en req.session.userId.').toEqual({ userId: 'ana' });
  });

  it('salir destruye la sesión', async () => {
    const agente = request.agent(app.getHttpServer());
    await agente.post('/entrar');
    const salida = await agente.post('/salir');
    expect(salida.status, 'POST /salir debería responder 204 (después de destruir la sesión).').toBe(204);
    const res = await agente.get('/yo');
    expect(res.body, 'Después de salir, /yo debería devolver { userId: null }. Usa req.session.destroy().').toEqual({ userId: null });
  });
});
