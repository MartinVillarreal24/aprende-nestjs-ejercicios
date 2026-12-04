import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

// The real source is slow and costs money: we want to call it as little as possible.
@Injectable()
export class FuenteDeCotizaciones {
  async consultar(moneda: string): Promise<number> {
    await new Promise((resolver) => setTimeout(resolver, 300));
    return moneda.length * 100;
  }
}

@Injectable()
export class CotizacionesService {
  constructor(
    private readonly fuente: FuenteDeCotizaciones,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  // Exercise: return the quote. If it is already in the cache (key `cotizacion:<moneda>`),
  // return it without calling the source; otherwise query it and keep it for 10 seconds
  // (10_000 milliseconds).
  async obtener(moneda: string): Promise<number> {
    const clave = `cotizacion:${moneda}`;
    const guardada = await this.cache.get<number>(clave);
    if (guardada !== undefined && guardada !== null) {
      return guardada;
    }
    const valor = await this.fuente.consultar(moneda);
    await this.cache.set(clave, valor, 10_000);
    return valor;
  }

  // Exercise: delete the stored quote so the next query goes to the source.
  async invalidar(moneda: string): Promise<void> {
    await this.cache.del(`cotizacion:${moneda}`);
  }
}
