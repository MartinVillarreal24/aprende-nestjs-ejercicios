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

  despachar(tarea: string): string {
    if (tarea === 'pagos') {
      return this.moduleRef.get(PagosService, { strict: false }).ejecutar();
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
