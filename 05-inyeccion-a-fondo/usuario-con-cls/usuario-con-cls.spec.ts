import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('usuario-con-cls', () => {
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

  it('el servicio ve el usuario de cada petición', async () => {
    const ana = await request(app.getHttpServer())
      .get('/yo')
      .set('x-usuario', 'ana');
    const anonimo = await request(app.getHttpServer()).get('/yo');

    expect(
      ana.text,
      'Con x-usuario: ana, GET /yo debería responder "ana". Configura el middleware de ClsModule y guarda el encabezado con cls.set().',
    ).toBe('ana');
    expect(
      anonimo.text,
      'Sin encabezado, GET /yo debería responder "anónimo".',
    ).toBe('anónimo');
  });
});
