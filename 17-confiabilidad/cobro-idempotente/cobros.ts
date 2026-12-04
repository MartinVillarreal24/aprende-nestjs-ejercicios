import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { Idempotent } from '@nestjs/idempotency';

@Injectable()
export class PasarelaService {
  cobros: { id: string; importe: number }[] = [];

  cobrar(importe: number) {
    const cobro = { id: `cobro_${this.cobros.length + 1}`, importe };
    this.cobros.push(cobro);
    return cobro;
  }
}

@Controller('cobros')
export class CobrosController {
  constructor(private readonly pasarela: PasarelaService) {}

  // TODO: un cliente que repite la petición por un corte de red no debe cobrarse dos veces.
  // Haz que la ruta sea idempotente y que exija la cabecera Idempotency-Key.
  @Post()
  cobrar(@Body() cuerpo: { importe: number }) {
    return this.pasarela.cobrar(cuerpo.importe);
  }
}
