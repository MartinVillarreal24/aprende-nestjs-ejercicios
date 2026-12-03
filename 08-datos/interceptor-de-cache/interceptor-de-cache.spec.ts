import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Cache } from 'cache-manager';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CatalogoController, reiniciarContador } from './catalogo.controller.js';

describe('interceptor-de-cache: /catalogo', () => {
  let app: INestApplication;
  let cache: Cache;

  beforeEach(async () => {
    reiniciarContador();
    const moduleRef = await Test.createTestingModule({
      imports: [CacheModule.register()],
      controllers: [CatalogoController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    cache = moduleRef.get(CACHE_MANAGER);
  });

  afterEach(async () => {
    await app.close();
  });

  it('la segunda petición GET /catalogo sale de la caché', async () => {
    const primera = await request(app.getHttpServer()).get('/catalogo');
    const segunda = await request(app.getHttpServer()).get('/catalogo');

    expect(primera.body, 'La primera respuesta debería ser { consulta: 1 }.').toEqual({ consulta: 1 });
    expect(
      segunda.body,
      'La segunda respuesta debería ser la misma { consulta: 1 }, sin ejecutar el método otra vez. ¿Pusiste @UseInterceptors(CacheInterceptor)?',
    ).toEqual({ consulta: 1 });
  });

  it('guarda la respuesta con la clave "catalogo"', async () => {
    await request(app.getHttpServer()).get('/catalogo');

    expect(
      await cache.get('catalogo'),
      'La caché debería tener la clave "catalogo". Usa @CacheKey(\'catalogo\') en el método.',
    ).toEqual({ consulta: 1 });
  });

  it('la respuesta dura 60 segundos', async () => {
    await request(app.getHttpServer()).get('/catalogo');

    const caduca = await cache.ttl('catalogo');
    const restante = (caduca ?? 0) - Date.now();

    expect(
      restante > 50_000 && restante <= 60_000,
      'La entrada debería caducar en unos 60 segundos. Usa @CacheTTL(60_000): el tiempo va en milisegundos.',
    ).toBe(true);
  });

  it('POST /catalogo/recargar borra la caché', async () => {
    await request(app.getHttpServer()).get('/catalogo');

    const respuesta = await request(app.getHttpServer()).post('/catalogo/recargar');
    const siguiente = await request(app.getHttpServer()).get('/catalogo');

    expect(respuesta.status, 'POST /catalogo/recargar debería responder 204.').toBe(204);
    expect(
      siguiente.body,
      'Después de recargar, GET /catalogo debería ejecutar el método otra vez: { consulta: 2 }. Borra la clave con this.cache.del(\'catalogo\').',
    ).toEqual({ consulta: 2 });
  });
});
