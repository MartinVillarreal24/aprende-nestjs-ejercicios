import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('etiqueta-transitoria', () => {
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

  it('cada servicio que la usa recibe su propia etiqueta', async () => {
    const res = await request(app.getHttpServer()).get('/etiquetas');

    expect(
      res.body,
      'GET /etiquetas debería devolver { productos: "productos", usuarios: "usuarios" }. Si ambos dicen "usuarios", comparten la misma instancia de EtiquetaService: necesitas una instancia por cada servicio que la recibe.',
    ).toEqual({ productos: 'productos', usuarios: 'usuarios' });
  });
});
