import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('articulo-no-encontrado: error 404', () => {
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

  it('devuelve la herramienta que existe', async () => {
    const res = await request(app.getHttpServer()).get('/herramientas/sierra');

    expect(res.status, 'GET /herramientas/sierra debería responder con estado 200.').toBe(200);
    expect(res.body, 'Debería devolver { nombre: "sierra" }.').toEqual({ nombre: 'sierra' });
  });

  it('responde 404 con un mensaje claro si no existe', async () => {
    const res = await request(app.getHttpServer()).get('/herramientas/soplete');

    expect(res.status, 'GET /herramientas/soplete debería responder con estado 404: lanza una NotFoundException.').toBe(404);
    expect(res.body.message, 'El mensaje debería ser "No tenemos la herramienta soplete".').toBe('No tenemos la herramienta soplete');
  });
});
