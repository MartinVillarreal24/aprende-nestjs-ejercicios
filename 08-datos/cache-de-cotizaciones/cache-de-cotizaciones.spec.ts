import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import { Test } from '@nestjs/testing';
import type { Cache } from 'cache-manager';
import { beforeEach, describe, expect, it } from 'vitest';
import { CotizacionesService, FuenteDeCotizaciones } from './cotizaciones.service.js';

class FuenteContada extends FuenteDeCotizaciones {
  llamadas: string[] = [];

  override async consultar(moneda: string): Promise<number> {
    this.llamadas.push(moneda);
    return moneda.length * 100;
  }
}

describe('cache-de-cotizaciones: CotizacionesService', () => {
  let servicio: CotizacionesService;
  let fuente: FuenteContada;
  let cache: Cache;

  beforeEach(async () => {
    fuente = new FuenteContada();
    const moduleRef = await Test.createTestingModule({
      imports: [CacheModule.register()],
      providers: [CotizacionesService, { provide: FuenteDeCotizaciones, useValue: fuente }],
    }).compile();
    await moduleRef.init();
    servicio = moduleRef.get(CotizacionesService);
    cache = moduleRef.get(CACHE_MANAGER);
  });

  it('la segunda consulta de la misma moneda sale de la caché', async () => {
    const primera = await servicio.obtener('eur');
    const segunda = await servicio.obtener('eur');

    expect([primera, segunda], 'Las dos consultas deberían devolver el mismo valor (300).').toEqual([300, 300]);
    expect(
      fuente.llamadas,
      'La fuente debería consultarse una sola vez: la segunda respuesta debe salir de la caché.',
    ).toEqual(['eur']);
  });

  it('cada moneda tiene su propia clave', async () => {
    await servicio.obtener('eur');
    await servicio.obtener('usd');

    expect(fuente.llamadas, 'Cada moneda distinta debería consultarse a la fuente una vez.').toEqual(['eur', 'usd']);
    expect(await cache.get('cotizacion:eur'), 'La clave de la caché debería ser "cotizacion:eur".').toBe(300);
  });

  it('invalidar() obliga a consultar de nuevo', async () => {
    await servicio.obtener('eur');

    await servicio.invalidar('eur');
    await servicio.obtener('eur');

    expect(
      fuente.llamadas,
      'Después de invalidar("eur") la siguiente consulta debería ir otra vez a la fuente.',
    ).toEqual(['eur', 'eur']);
  });
});
