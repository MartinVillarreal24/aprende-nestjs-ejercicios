import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('datos-de-la-peticion: GET /huella', () => {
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

  it('devuelve los datos de la petición', async () => {
    const res = await request(app.getHttpServer())
      .get('/huella')
      .set('User-Agent', 'navegador-de-prueba')
      .set('Accept-Language', 'es-PE');

    expect(res.status, 'GET /huella debería responder con estado 200.').toBe(200);
    expect(res.body.metodo, 'metodo debería ser "GET" (está en el objeto de la petición).').toBe('GET');
    expect(res.body.ruta, 'ruta debería ser "/huella".').toBe('/huella');
    expect(res.body.agente, 'agente debería ser el valor de la cabecera User-Agent: "navegador-de-prueba".').toBe('navegador-de-prueba');
    expect(res.body.idioma, 'idioma debería ser el valor de la cabecera Accept-Language: "es-PE".').toBe('es-PE');
  });
});
