import { Controller, Get, Injectable } from '@nestjs/common';
import { Signal, Timeout } from '@nestjs/resilience';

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

  @Get('stock')
  @Timeout('100ms')
  stock(@Signal() signal: AbortSignal) {
    return this.proveedor.responder(signal);
  }
}
