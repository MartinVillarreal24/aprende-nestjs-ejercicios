import { Controller, Get, Injectable } from '@nestjs/common';
import { Timeout } from '@nestjs/resilience';

@Injectable()
export class ProveedorService {
  cancelado = false;

  // Takes 1.5 s, but gives up as soon as the signal aborts.
  responder(signal: AbortSignal): Promise<{ stock: number }> {
    return new Promise((resolver, rechazar) => {
      const temporizador = setTimeout(() => resolver({ stock: 7 }), 1500);
      signal.addEventListener('abort', () => {
        clearTimeout(temporizador);
        this.cancelado = true;
        rechazar(signal.reason);
      });
    });
  }
}

@Controller('proveedor')
export class ProveedorController {
  constructor(private readonly proveedor: ProveedorService) {}

  // TODO: da a esta ruta un plazo de 100 ms y, cuando se agote, cancela la llamada al proveedor.
  @Get('stock')
  stock() {
    return this.proveedor.responder(new AbortController().signal);
  }
}
