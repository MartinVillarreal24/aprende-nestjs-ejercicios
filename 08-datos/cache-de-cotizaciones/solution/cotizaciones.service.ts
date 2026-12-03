import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

// La fuente real tarda y cuesta dinero: queremos llamarla lo menos posible.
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

  // Devuelve la cotización. Si ya está en la caché (clave `cotizacion:<moneda>`),
  // la devuelve sin llamar a la fuente; si no, la consulta y la guarda 10 segundos
  // (10_000 milisegundos).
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

  // Borra la cotización guardada para que la próxima consulta vaya a la fuente.
  async invalidar(moneda: string): Promise<void> {
    await this.cache.del(`cotizacion:${moneda}`);
  }
}
