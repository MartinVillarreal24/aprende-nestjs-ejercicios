import { Controller, Get, Module, Session } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { crearApp } from './crear-app.js';

@Controller()
class VisitasController {
  @Get('visitas')
  visitas(@Session() session: Record<string, number>): { visitas: number } {
    session.visitas = (session.visitas ?? 0) + 1;
    return { visitas: session.visitas };
  }

  @Get('publico')
  publico(): string {
    return 'sin sesión';
  }
}

@Module({ controllers: [VisitasController] })
class AppModule {}

describe('contador-de-visitas: crearApp()', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await crearApp(AppModule);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('cuenta las visitas de cada visitante', async () => {
    const ana = request.agent(app.getHttpServer());
    const primera = await ana.get('/visitas');
    expect(primera.body, 'La primera visita debería devolver { visitas: 1 }. ¿Registraste app.use(session({ ... }))?').toEqual({ visitas: 1 });
    expect((await ana.get('/visitas')).body).toEqual({ visitas: 2 });
    expect((await ana.get('/visitas')).body).toEqual({ visitas: 3 });

    const luis = request.agent(app.getHttpServer());
    expect((await luis.get('/visitas')).body, 'Cada visitante tiene su propia sesión: el contador de Luis empieza en 1.').toEqual({ visitas: 1 });
  });

  it('la cookie de sesión es HttpOnly y SameSite=Lax', async () => {
    const res = await request(app.getHttpServer()).get('/visitas');
    const cabecera = res.headers['set-cookie']?.[0] ?? '';
    expect(cabecera, 'Debería enviar la cookie de sesión (connect.sid).').toContain('connect.sid=');
    expect(cabecera, 'La cookie debería ser HttpOnly (opción cookie.httpOnly).').toContain('HttpOnly');
    expect(cabecera, 'La cookie debería tener SameSite=Lax (opción cookie.sameSite).').toContain('SameSite=Lax');
  });

  it('firma la cookie con el secreto del ejercicio', async () => {
    const res = await request(app.getHttpServer()).get('/visitas');
    const valor = decodeURIComponent((res.headers['set-cookie']?.[0] ?? '').split(';')[0].split('=').slice(1).join('='));
    const [, id = '', firma = ''] = /^s:(.+)\.([^.]+)$/.exec(valor) ?? [];
    const esperada = createHmac('sha256', 'secreto-del-ejercicio').update(id).digest('base64').replace(/=+$/, '');
    expect(firma, 'La cookie debería estar firmada con el secreto \'secreto-del-ejercicio\' (opción secret).').toBe(esperada);
  });

  it('no crea sesiones para quien no guarda nada', async () => {
    const res = await request(app.getHttpServer()).get('/publico');
    expect(res.headers['set-cookie'], 'Una petición que no toca la sesión no debería recibir cookie: saveUninitialized: false.').toBeUndefined();
  });
});
