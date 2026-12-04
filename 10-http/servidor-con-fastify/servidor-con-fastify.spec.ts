import { Controller, Get, Module } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { InfoServidor, crearApp } from './servidor.js';

@Controller()
class InfoController {
  constructor(private readonly info: InfoServidor) {}

  @Get('info')
  datos(): { tipo: string; conInject: boolean } {
    return { tipo: this.info.tipo(), conInject: this.info.conInject() };
  }
}

@Module({ controllers: [InfoController], providers: [InfoServidor] })
class AppModule {}

describe('servidor-con-fastify', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await crearApp(AppModule);
    await app.init();
    const instancia = app.getHttpAdapter().getInstance() as unknown as { ready?: () => PromiseLike<unknown> };
    await instancia.ready?.();
  });

  afterAll(async () => {
    await app.close();
  });

  it('la aplicación corre sobre Fastify', () => {
    expect(app.getHttpAdapter().getType(), 'El tipo del adaptador debería ser "fastify". Pasa new FastifyAdapter() como segundo argumento de NestFactory.create.').toBe('fastify');
  });

  it('el servicio lee el adaptador con HttpAdapterHost', async () => {
    if (typeof app.inject !== 'function') {
      expect.fail('La aplicación no corre sobre Fastify todavía: arregla primero crearApp().');
    }
    const res = await app.inject({ method: 'GET', url: '/info' });
    expect(res.json(), 'GET /info debería devolver { tipo: \'fastify\', conInject: true }. Usa this.host.httpAdapter.getType() y getInstance().').toEqual({ tipo: 'fastify', conInject: true });
  });
});
