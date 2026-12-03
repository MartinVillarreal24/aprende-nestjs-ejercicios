import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-global-recortar', () => {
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

  it('los textos del cuerpo llegan sin espacios sobrantes', async () => {
    const res = await request(app.getHttpServer()).post('/mensajes').send({ texto: '   hola   ' });

    expect(res.body, 'El controlador debería recibir "hola" sin espacios: registra RecortarPipe con el proveedor APP_PIPE.').toEqual({ recibido: '[hola]' });
  });
});
