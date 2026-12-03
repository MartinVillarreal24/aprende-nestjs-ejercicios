import {
  Controller,
  Get,
  Inject,
  Injectable,
  Module,
  Scope,
} from '@nestjs/common';
import { INQUIRER } from '@nestjs/core';

// Prefixes each message with the name of the class that received the service.
@Injectable({ scope: Scope.TRANSIENT })
export class RegistroService {
  private readonly origen: string;

  constructor(@Inject(INQUIRER) inquirer: object) {
    this.origen = inquirer.constructor.name;
  }

  escribir(mensaje: string): string {
    return `[${this.origen}] ${mensaje}`;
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
