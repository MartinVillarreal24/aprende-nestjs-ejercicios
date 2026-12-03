import { Controller, Get, Injectable, Module, Param } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

@Injectable()
export class PagosService {
  ejecutar(): string {
    return 'cobro hecho';
  }
}

// PagosModule keeps PagosService private: it does not export it.
@Module({ providers: [PagosService] })
export class PagosModule {}

@Injectable()
export class DespachadorService {
  constructor(private readonly moduleRef: ModuleRef) {}

  // Exercise: look up the service by class without importing it in the
  // constructor, even though it lives in another module.
  despachar(tarea: string): string {
    if (tarea === 'pagos') {
      return 'sin resultado';
    }
    return 'tarea desconocida';
  }
}

@Controller('despachar')
export class DespachadorController {
  constructor(private readonly despachador: DespachadorService) {}

  @Get(':tarea')
  despachar(@Param('tarea') tarea: string): string {
    return this.despachador.despachar(tarea);
  }
}

@Module({
  imports: [PagosModule],
  controllers: [DespachadorController],
  providers: [DespachadorService],
})
export class AppModule {}
