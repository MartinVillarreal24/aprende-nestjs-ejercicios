import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('redireccion-por-idioma: redirecciones', () => {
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

  const pedir = (ruta: string) => request(app.getHttpServer()).get(ruta).redirects(0);

  it('GET /inicio redirige a /es con 302', async () => {
    const res = await pedir('/inicio');

    expect(res.status, 'GET /inicio debería responder con estado 302 (redirección). Usa @Redirect().').toBe(302);
    expect(res.headers.location, 'La cabecera Location debería ser /es.').toBe('/es');
  });

  it('GET /inicio?idioma=en redirige a /en', async () => {
    const res = await pedir('/inicio?idioma=en');

    expect(res.headers.location, 'Con idioma=en, la cabecera Location debería ser /en (devuelve un objeto { url }).').toBe('/en');
    expect(res.status, 'Con idioma=en el estado debería seguir siendo 302.').toBe(302);
  });

  it('GET /inicio?idioma=pt redirige a /pt con 301', async () => {
    const res = await pedir('/inicio?idioma=pt');

    expect(res.status, 'Con idioma=pt el estado debería ser 301 (devuelve { url, statusCode }).').toBe(301);
    expect(res.headers.location, 'Con idioma=pt, la cabecera Location debería ser /pt.').toBe('/pt');
  });

  it('un idioma desconocido usa la redirección por defecto', async () => {
    const res = await pedir('/inicio?idioma=xx');

    expect(res.status, 'Con un idioma desconocido debería usarse el estado 302 del decorador.').toBe(302);
    expect(res.headers.location, 'Con un idioma desconocido, Location debería ser /es.').toBe('/es');
  });
});
