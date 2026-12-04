import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('spa-con-api: AppModule', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // NestFactory instead of Test.createTestingModule: ServeStaticModule needs the real HTTP adapter at start-up.
    app = await NestFactory.create(AppModule, { logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sirve el cliente en la raíz y sus archivos', async () => {
    const raiz = await request(app.getHttpServer()).get('/');
    expect(raiz.status, 'GET / debería responder 200 con el index.html del cliente. Importa ServeStaticModule.forRoot({ rootPath }).').toBe(200);
    expect(raiz.text).toContain('Aplicación de una sola página');

    const js = await request(app.getHttpServer()).get('/assets/app.js');
    expect(js.status).toBe(200);
    expect(js.text).toContain('cliente');
  });

  it('devuelve index.html para las rutas del cliente', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/12');
    expect(res.status, 'Una ruta que no es un archivo debería responder el index.html (200).').toBe(200);
    expect(res.text).toContain('Aplicación de una sola página');
  });

  it('la API sigue siendo de Nest', async () => {
    const res = await request(app.getHttpServer()).get('/api/hola');
    expect(res.body, 'GET /api/hola debería devolver el JSON del controlador.').toEqual({ mensaje: 'hola desde la API' });
  });

  it('una ruta de la API que no existe da 404 de verdad', async () => {
    const res = await request(app.getHttpServer()).get('/api/nada');
    expect(res.status, 'GET /api/nada debería dar 404, no el HTML del cliente. Excluye /api con la opción exclude.').toBe(404);
    expect(res.text).not.toContain('Aplicación de una sola página');
  });
});
