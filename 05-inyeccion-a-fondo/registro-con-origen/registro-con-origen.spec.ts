import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('registro-con-origen', () => {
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

  it('cada mensaje lleva el nombre de la clase que lo escribe', async () => {
    const res = await request(app.getHttpServer()).get('/registros');

    expect(
      res.body,
      'GET /registros debería devolver ["[PedidosService] pedido procesado", "[PagosService] cobro hecho"]. Inyecta INQUIRER en RegistroService para saber quién lo recibió.',
    ).toEqual([
      '[PedidosService] pedido procesado',
      '[PagosService] cobro hecho',
    ]);
  });
});
