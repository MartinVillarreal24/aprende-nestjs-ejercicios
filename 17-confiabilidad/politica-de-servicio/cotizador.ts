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
  constructor(
    private readonly cliente: ClienteTransportista,
    private readonly resiliencia: ResilienceService,
  ) {}

  // TODO: los servicios no pueden usar @Retry. Ejecuta la llamada dentro de una política
  // creada con this.resiliencia.create(...): hasta 3 intentos en total, con 5 ms de espera fija.
  cotizar(destino: string) {
    return this.cliente.pedirPrecio(destino);
  }
}
