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

  @Post()
  @Idempotent({ required: true })
  cobrar(@Body() cuerpo: { importe: number }) {
    return this.pasarela.cobrar(cuerpo.importe);
  }
}
