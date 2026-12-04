import { Controller, Get, Module, Version } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearApp } from './crear-app.js';

@Controller({ path: 'mascotas', version: '1' })
class MascotasV1Controller {
  @Get()
  listar(): string[] {
    return ['Luna', 'Rocky'];
  }
}

@Controller({ path: 'mascotas', version: '2' })
class MascotasV2Controller {
  @Get()
  listar(): { nombre: string }[] {
    return [{ nombre: 'Luna' }, { nombre: 'Rocky' }];
  }
}

// No version declared on purpose.
@Controller('saludo')
class SaludoController {
  @Get()
  saludar(): string {
    return 'hola';
  }

  @Version('2')
  @Get('nuevo')
  saludarNuevo(): string {
    return 'hola, versión 2';
  }
}

@Module({ controllers: [MascotasV1Controller, MascotasV2Controller, SaludoController] })
class TiendaModule {}

describe('version-en-la-url: crearApp()', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await crearApp(TiendaModule);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sirve cada versión en su propia URL', async () => {
    const v1 = await request(app.getHttpServer()).get('/v1/mascotas');
    expect(v1.status, 'GET /v1/mascotas debería responder 200. ¿Activaste el versionado por URL con app.enableVersioning?').toBe(200);
    expect(v1.body, 'La versión 1 devuelve una lista de textos.').toEqual(['Luna', 'Rocky']);

    const v2 = await request(app.getHttpServer()).get('/v2/mascotas');
    expect(v2.status, 'GET /v2/mascotas debería responder 200.').toBe(200);
    expect(v2.body, 'La versión 2 devuelve objetos con nombre.').toEqual([{ nombre: 'Luna' }, { nombre: 'Rocky' }]);
  });

  it('no sirve la ruta sin versión', async () => {
    const res = await request(app.getHttpServer()).get('/mascotas');
    expect(res.status, 'Con versionado por URL, /mascotas (sin /v1 ni /v2) no debería existir: 404.').toBe(404);
  });

  it('un controlador sin versión responde como versión 1', async () => {
    const res = await request(app.getHttpServer()).get('/v1/saludo');
    expect(res.status, 'GET /v1/saludo debería responder 200: pasa defaultVersion: \'1\' a enableVersioning.').toBe(200);
    expect(res.text).toBe('hola');

    const sinVersion = await request(app.getHttpServer()).get('/saludo');
    expect(sinVersion.status, 'Con una versión por defecto, /saludo (sin prefijo de versión) ya no existe.').toBe(404);
  });

  it('una ruta puede sobrescribir la versión del controlador', async () => {
    const res = await request(app.getHttpServer()).get('/v2/saludo/nuevo');
    expect(res.status, 'GET /v2/saludo/nuevo debería responder 200.').toBe(200);
  });
});
