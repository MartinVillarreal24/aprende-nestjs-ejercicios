import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SaludController, limites } from './salud.js';

describe('salud-viva-y-lista', () => {
  let app: INestApplication;
  const limitesOriginales = { ...limites };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [SaludController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    Object.assign(limites, limitesOriginales);
    await app.close();
  });

  it('GET /salud/viva responde ok sin comprobar ninguna dependencia', async () => {
    const res = await request(app.getHttpServer()).get('/salud/viva');

    expect(res.status, 'La ruta /salud/viva debería existir y responder 200.').toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.details, 'La comprobación de vida no debería mirar nada: details debería estar vacío.').toEqual({});
  });

  it('la ruta viva sigue verde aunque falle la memoria: no mira dependencias', async () => {
    limites.heapBytes = 1;

    const res = await request(app.getHttpServer()).get('/salud/viva');

    expect(res.status, 'Si /salud/viva mirase la memoria, un fallo reiniciaría el contenedor sin arreglar nada.').toBe(200);
  });

  it('GET /salud/lista comprueba la memoria y el disco', async () => {
    const res = await request(app.getHttpServer()).get('/salud/lista');

    expect(res.status).toBe(200);
    expect(Object.keys(res.body.details).sort(), 'La ruta de disponibilidad debería informar de "heap" y "disco".').toEqual(['disco', 'heap']);
  });

  it('GET /salud/lista responde 503 cuando una comprobación falla', async () => {
    limites.heapBytes = 1;

    const res = await request(app.getHttpServer()).get('/salud/lista');

    expect(res.status, 'Con la memoria por encima del límite, la ruta lista debería responder 503.').toBe(503);
    expect(res.body.status).toBe('error');
    expect(res.body.error.heap.status).toBe('down');
  });
});
