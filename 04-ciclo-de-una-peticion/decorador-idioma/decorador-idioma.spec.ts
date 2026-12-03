import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('decorador-idioma', () => {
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

  it('sin cabecera usa español', async () => {
    const res = await request(app.getHttpServer()).get('/saludo');

    expect(res.body, 'GET /saludo sin X-Idioma debería devolver { idioma: "es" }.').toEqual({ idioma: 'es' });
  });

  it('con la cabecera usa su valor', async () => {
    const res = await request(app.getHttpServer()).get('/saludo').set('X-Idioma', 'en');

    expect(res.body, 'GET /saludo con X-Idioma: en debería devolver { idioma: "en" }.').toEqual({ idioma: 'en' });
  });
});
