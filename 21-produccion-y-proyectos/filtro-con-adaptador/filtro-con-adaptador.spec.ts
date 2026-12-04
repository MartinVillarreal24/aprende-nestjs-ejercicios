import type { INestApplication } from '@nestjs/common';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { AppModule } from './filtro.js';

describe.each(['express', 'fastify'] as const)('filtro-con-adaptador: sobre %s', (plataforma) => {
  let app: INestApplication;

  afterEach(async () => {
    await app.close();
  });

  async function crearApp() {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = plataforma === 'fastify' ? moduleRef.createNestApplication(new FastifyAdapter(), { logger: false }) : moduleRef.createNestApplication({ logger: false });
    await app.init();
    if (plataforma === 'fastify') await app.getHttpAdapter().getInstance().ready();
    return request(app.getHttpServer());
  }

  it('un error inesperado responde 500 con la ruta', async () => {
    const res = await (await crearApp()).get('/falla');
    expect(res.status, `En ${plataforma} el error de /falla debería responder 500.`).toBe(500);
    expect(res.body, `En ${plataforma} el cuerpo debería ser { statusCode: 500, ruta: "/falla" }. Usa httpAdapter.reply() en lugar de la respuesta de Express.`).toEqual({ statusCode: 500, ruta: '/falla' });
  });

  it('una ruta que no existe responde 404 con la ruta', async () => {
    const res = await (await crearApp()).get('/nada');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ statusCode: 404, ruta: '/nada' });
  });
});
