import { type INestApplication } from '@nestjs/common';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SaludController, servicios } from './pagos.js';

describe('comprobar-un-servicio', () => {
  let app: INestApplication;
  let falso: Server;
  let respuesta = { codigo: 200, cuerpo: { status: 'ok' } as unknown };

  // A local stand-in for the payments service: no real network.
  beforeAll(async () => {
    falso = createServer((_req, res) => {
      res.writeHead(respuesta.codigo, { 'content-type': 'application/json' });
      res.end(JSON.stringify(respuesta.cuerpo));
    });
    await new Promise<void>((resolver) => falso.listen(0, '127.0.0.1', resolver));
    servicios.pagos = `http://127.0.0.1:${(falso.address() as AddressInfo).port}/salud`;
  });

  afterAll(async () => {
    await new Promise((resolver) => falso.close(resolver));
  });

  beforeEach(async () => {
    respuesta = { codigo: 200, cuerpo: { status: 'ok' } };
    const moduleRef = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [SaludController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('el servicio dice ok: la comprobación responde 200', async () => {
    const res = await request(app.getHttpServer()).get('/salud/pagos');

    expect(res.status).toBe(200);
    expect(res.body.info.pagos.status).toBe('up');
  });

  it('el servicio responde 200 pero con status "caido": se considera caído', async () => {
    respuesta = { codigo: 200, cuerpo: { status: 'caido' } };

    const res = await request(app.getHttpServer()).get('/salud/pagos');

    expect(res.status, 'El servicio contesta 200, pero su cuerpo dice "caido": usa `verify` para leer el cuerpo.').toBe(503);
    expect(res.body.error.pagos.status).toBe('down');
  });

  it('un 500 del servicio sigue siendo un fallo', async () => {
    respuesta = { codigo: 500, cuerpo: { status: 'ok' } };

    const res = await request(app.getHttpServer()).get('/salud/pagos');

    expect(res.status, 'Un 500 nunca debería contar como sano, diga lo que diga el cuerpo.').toBe(503);
  });
});
