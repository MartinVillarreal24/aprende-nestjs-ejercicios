import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PreferenciasController } from './preferencias.controller.js';

@Module({ controllers: [PreferenciasController] })
class AppModule {}

describe('tema-por-cookie: PreferenciasController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lee el tema de la cookie', async () => {
    const res = await request(app.getHttpServer()).get('/preferencias').set('Cookie', 'tema=oscuro; otra=1');
    expect(res.body, 'Con la cookie tema=oscuro debería devolver { tema: \'oscuro\' }. Lee la cookie con @Cookies(\'tema\').').toEqual({ tema: 'oscuro' });
  });

  it('usa "claro" cuando no hay cookie', async () => {
    const res = await request(app.getHttpServer()).get('/preferencias');
    expect(res.body, 'Sin cookie debería devolver { tema: \'claro\' }.').toEqual({ tema: 'claro' });
  });

  it('guarda el tema en una cookie con los atributos pedidos', async () => {
    const res = await request(app.getHttpServer()).post('/preferencias/tema/oscuro');
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ guardado: 'oscuro' });

    const cabecera = res.headers['set-cookie']?.[0] ?? '';
    expect(cabecera, 'La respuesta debería traer una cabecera Set-Cookie con tema=oscuro. Usa httpAdapter.setCookie(res, ...).').toContain('tema=oscuro');
    expect(cabecera, 'La cookie debería ser HttpOnly.').toContain('HttpOnly');
    expect(cabecera, 'La cookie debería tener SameSite=Lax.').toContain('SameSite=Lax');
    expect(cabecera, 'Treinta días son 2592000 segundos: maxAge va en segundos, no en milisegundos.').toContain('Max-Age=2592000');
  });

  it('rechaza un tema desconocido', async () => {
    const res = await request(app.getHttpServer()).post('/preferencias/tema/rosa');
    expect(res.status, 'Un tema desconocido debería dar 400.').toBe(400);
    expect(res.headers['set-cookie'], 'No debería guardarse ninguna cookie.').toBeUndefined();
  });
});
