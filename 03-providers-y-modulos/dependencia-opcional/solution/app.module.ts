import { Controller, Get, Injectable, Module, Optional } from '@nestjs/common';

// Nobody registers this class in any module on purpose: auditing is optional.
@Injectable()
export class AuditoriaService {
  anotar(texto: string): void {
    console.log(texto);
  }
}

@Injectable()
export class PedidosService {
  // Exercise: the app must start even when AuditoriaService is not registered.
  // If it is missing, `confirmar` still returns 'confirmado' and writes nothing.
  constructor(@Optional() private readonly auditoria?: AuditoriaService) {}

  confirmar(): string {
    this.auditoria?.anotar('pedido confirmado');
    return 'confirmado';
  }
}

@Controller('pedidos')
class PedidosController {
  constructor(private readonly pedidos: PedidosService) {}

  @Get('confirmar')
  confirmar() {
    return this.pedidos.confirmar();
  }
}

@Module({
  controllers: [PedidosController],
  providers: [PedidosService],
})
export class AppModule {}
