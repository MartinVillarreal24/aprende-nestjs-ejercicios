import { Controller, Get, Injectable, Module, Scope } from '@nestjs/common';

// Exercise: RegistroService must prefix each message with the name of the
// class that received it, for example "[PedidosService] listo".
@Injectable({ scope: Scope.TRANSIENT })
export class RegistroService {
  escribir(mensaje: string): string {
    return `[desconocido] ${mensaje}`;
  }
}

@Injectable()
export class PedidosService {
  constructor(private readonly registro: RegistroService) {}

  procesar(): string {
    return this.registro.escribir('pedido procesado');
  }
}

@Injectable()
export class PagosService {
  constructor(private readonly registro: RegistroService) {}

  cobrar(): string {
    return this.registro.escribir('cobro hecho');
  }
}

@Controller('registros')
export class RegistrosController {
  constructor(
    private readonly pedidos: PedidosService,
    private readonly pagos: PagosService,
  ) {}

  @Get()
  ver() {
    return [this.pedidos.procesar(), this.pagos.cobrar()];
  }
}

@Module({
  controllers: [RegistrosController],
  providers: [RegistroService, PedidosService, PagosService],
})
export class AppModule {}
