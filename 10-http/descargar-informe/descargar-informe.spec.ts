import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InformesController } from './informes.controller.js';

@Module({ controllers: [InformesController] })
class AppModule {}

describe('descargar-informe: GET /informes/:nombre', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('entrega el CSV con las cabeceras de una descarga', async () => {
    const res = await request(app.getHttpServer()).get('/informes/ventas');

    expect(res.status).toBe(200);
    expect(res.headers['content-type'], 'Content-Type debería ser text/csv. Pásalo en las opciones de StreamableFile (type).').toContain('text/csv');
    expect(res.headers['content-disposition'], 'Content-Disposition debería ser attachment; filename="ventas.csv" (opción disposition).').toBe('attachment; filename="ventas.csv"');
    expect(res.headers['content-length'], 'Content-Length debería ser el tamaño en bytes del CSV (opción length).').toBe(String(Buffer.byteLength('mes,total\nenero,100\nfebrero,120\n')));
    expect(res.text, 'El cuerpo debería ser el texto del CSV.').toBe('mes,total\nenero,100\nfebrero,120\n');
  });

  it('el nombre del archivo sigue al informe pedido', async () => {
    const res = await request(app.getHttpServer()).get('/informes/gastos');
    expect(res.headers['content-disposition']).toBe('attachment; filename="gastos.csv"');
  });

  it('un informe desconocido da 404', async () => {
    const res = await request(app.getHttpServer()).get('/informes/inventado');
    expect(res.status).toBe(404);
  });
});
