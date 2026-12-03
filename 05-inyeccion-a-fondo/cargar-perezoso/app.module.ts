import { Controller, Get, Injectable, Module } from '@nestjs/common';

// How many times the heavy service has been built.
export const estado = { construcciones: 0 };

@Injectable()
export class PesadoService {
  constructor() {
    estado.construcciones += 1;
  }

  calcular(): string {
    return 'cálculo terminado';
  }
}

@Module({
  providers: [PesadoService],
  exports: [PesadoService],
})
export class PesadoModule {}

// Exercise: PesadoModule must only be loaded when the first request needs it.
@Controller('calculo')
export class CalculoController {
  constructor(private readonly pesado: PesadoService) {}

  @Get()
  calcular(): string {
    return this.pesado.calcular();
  }
}

@Module({
  imports: [PesadoModule],
  controllers: [CalculoController],
})
export class AppModule {}
