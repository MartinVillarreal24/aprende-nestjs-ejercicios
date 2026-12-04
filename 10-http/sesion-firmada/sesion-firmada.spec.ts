import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IdentidadController } from './identidad.controller.js';

@Module({ controllers: [IdentidadController] })
class AppModule {}

describe('sesion-firmada: IdentidadController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false, cookies: { secret: 'secreto-de-la-prueba' } });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('entrar guarda una cookie firmada y yo la reconoce', async () => {
    const agente = request.agent(app.getHttpServer());
    const entrada = await agente.post('/entrar');
    const cabecera = entrada.headers['set-cookie']?.[0] ?? '';
    expect(cabecera, 'Debería enviar la cookie uid. Pasa `signed: true` a setCookie.').toContain('uid=');
    expect(decodeURIComponent(cabecera), 'La cookie debería estar firmada: su valor empieza por "s:" y no es solo "ana".').toContain('uid=s:ana.');
    expect(cabecera, 'La cookie debería ser HttpOnly.').toContain('HttpOnly');

    const res = await agente.get('/yo');
    expect(res.body, 'Con la cookie firmada, /yo debería devolver { uid: \'ana\' }. Léela con @SignedCookies(\'uid\').').toEqual({ uid: 'ana' });
  });

  it('ignora una cookie sin firma', async () => {
    const res = await request(app.getHttpServer()).get('/yo').set('Cookie', 'uid=ana');
    expect(res.body, 'Una cookie sin firma no prueba nada: /yo debería devolver { uid: null }.').toEqual({ uid: null });
  });

  it('ignora una cookie manipulada', async () => {
    const res = await request(app.getHttpServer())
      .get('/yo')
      .set('Cookie', `uid=${encodeURIComponent('s:admin.firma-inventada')}`);
    expect(res.body, 'Una firma falsa debería dar { uid: null }.').toEqual({ uid: null });
  });

  it('salir borra la cookie', async () => {
    const res = await request(app.getHttpServer()).post('/salir');
    expect(res.status, 'POST /salir debería responder 204.').toBe(204);
    const cabecera = res.headers['set-cookie']?.[0] ?? '';
    expect(cabecera, 'Debería enviar una cookie uid que caduca ya (Max-Age=0). Usa httpAdapter.clearCookie(res, \'uid\').').toContain('uid=;');
    expect(cabecera).toContain('Max-Age=0');
  });
});
