import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('panel-por-subdominio: host con parámetro', () => {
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

  it('responde según la tienda del subdominio', async () => {
    const ana = await request(app.getHttpServer()).get('/').set('Host', 'ana.mitienda.com');
    const luis = await request(app.getHttpServer()).get('/').set('Host', 'luis.mitienda.com');

    expect(ana.text, 'Con el host ana.mitienda.com debería responder "Bienvenido a la tienda ana".').toBe('Bienvenido a la tienda ana');
    expect(luis.text, 'Con el host luis.mitienda.com debería responder "Bienvenido a la tienda luis". Lee el nombre con @HostParam().').toBe(
      'Bienvenido a la tienda luis',
    );
  });

  it('no responde en otros dominios', async () => {
    const res = await request(app.getHttpServer()).get('/').set('Host', 'otro-sitio.com');

    expect(res.status, 'Con el host otro-sitio.com debería dar 404: el controlador solo atiende *.mitienda.com.').toBe(404);
  });
});
