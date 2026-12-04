import { Injectable } from '@nestjs/common';
import { ResilienceService } from '@nestjs/resilience';

// A fake HTTP client of an external carrier.
@Injectable()
export class ClienteTransportista {
  llamadas = 0;
  fallosPendientes = 0;

  async pedirPrecio(destino: string) {
    this.llamadas++;
    if (this.fallosPendientes > 0) {
      this.fallosPendientes--;
      throw new Error('el transportista no responde');
    }
    return { destino, precio: 12 };
  }
}

@Injectable()
export class CotizadorService {
  private readonly politica;

  constructor(
    private readonly cliente: ClienteTransportista,
    resiliencia: ResilienceService,
  ) {
    this.politica = resiliencia.create({
      retry: { attempts: 3, backoff: { delay: 5, factor: 1, jitter: 'none' } },
    });
  }

  cotizar(destino: string) {
    return this.politica.execute(() => this.cliente.pedirPrecio(destino));
  }
}
