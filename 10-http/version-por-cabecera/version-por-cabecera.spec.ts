import { Module, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EstadoController, PreciosController } from './precios.controller.js';

@Module({ controllers: [PreciosController, EstadoController] })
class TiendaModule {}

describe('version-por-cabecera: PreciosController y EstadoController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await NestFactory.create(TiendaModule, { logger: false });
    app.enableVersioning({ type: VersioningType.HEADER, header: 'X-API-Version' });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const get = (ruta: string, version?: string) => {
    const peticion = request(app.getHttpServer()).get(ruta);
    return version ? peticion.set('X-API-Version', version) : peticion;
  };

  it('/precios responde en las versiones 1 y 2', async () => {
    const v1 = await get('/precios', '1');
    expect(v1.status, 'GET /precios con X-API-Version: 1 debería responder 200. Declara la versión en @Controller({ path, version }).').toBe(200);
    const v2 = await get('/precios', '2');
    expect(v2.status, 'GET /precios con X-API-Version: 2 debería responder 200. Un controlador puede declarar varias versiones con un arreglo.').toBe(200);
    const v3 = await get('/precios', '3');
    expect(v3.status, 'La versión 3 no existe: 404.').toBe(404);
  });

  it('/precios/descuentos solo existe en la versión 2', async () => {
    const v2 = await get('/precios/descuentos', '2');
    expect(v2.status, 'GET /precios/descuentos con la versión 2 debería responder 200. Usa @Version(\'2\') en el método.').toBe(200);
    const v1 = await get('/precios/descuentos', '1');
    expect(v1.status, 'En la versión 1 los descuentos no existen: 404.').toBe(404);
  });

  it('/estado responde con cualquier versión y sin versión', async () => {
    for (const version of ['1', '2', '9', undefined]) {
      const res = await get('/estado', version);
      expect(res.status, `GET /estado con la versión ${version ?? '(ninguna)'} debería responder 200. Usa VERSION_NEUTRAL.`).toBe(200);
    }
  });
});
