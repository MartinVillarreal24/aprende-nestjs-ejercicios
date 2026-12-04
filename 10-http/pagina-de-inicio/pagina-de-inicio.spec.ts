import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configurarVistas } from './configurar-vistas.js';
import { PaginaController } from './pagina.controller.js';

@Module({ controllers: [PaginaController] })
class AppModule {}

describe('pagina-de-inicio: GET /', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: false });
    configurarVistas(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('devuelve la plantilla con sus variables', async () => {
    const res = await request(app.getHttpServer()).get('/?nombre=Ana');
    expect(res.status, 'GET / debería responder 200. Si ves 500, revisa que configurarVistas() indique la carpeta y el motor.').toBe(200);
    expect(res.headers['content-type'], 'La respuesta debería ser HTML.').toContain('text/html');
    expect(res.text, 'Debería contener el título de la plantilla con el nombre: <h1>Hola, Ana</h1>.').toContain('<h1>Hola, Ana</h1>');
    expect(res.text, 'La lista de pendientes debería salir en <li>.').toContain('<li>pagar luz</li>');
    expect(res.text).toContain('<li>llamar a Ana</li>');
  });

  it('usa el nombre por defecto', async () => {
    const res = await request(app.getHttpServer()).get('/');
    expect(res.text).toContain('<h1>Hola, visitante</h1>');
  });

  it('escapa el HTML que viene del usuario', async () => {
    const res = await request(app.getHttpServer()).get('/').query({ nombre: '<script>x()</script>' });
    expect(res.text, 'Handlebars escapa {{nombre}}: nunca debería llegar un <script> sin escapar.').not.toContain('<script>');
    expect(res.text).toContain('&lt;script&gt;');
  });
});
