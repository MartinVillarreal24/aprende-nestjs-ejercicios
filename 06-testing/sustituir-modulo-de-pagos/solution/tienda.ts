// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable, Module, Body, Controller, Post } from '@nestjs/common';

@Injectable()
export class PagosService {
  cobrar(importe: number): { aprobado: boolean; referencia: string } {
    throw new Error(`La pasarela real no está disponible en pruebas (${importe})`);
  }
}

@Module({
  providers: [PagosService],
  exports: [PagosService],
})
export class PagosModule {}

// Un módulo de pagos de mentira: siempre aprueba y no sale a internet.
@Module({
  providers: [
    {
      provide: PagosService,
      useValue: { cobrar: (importe: number) => ({ aprobado: true, referencia: `falso-${importe}` }) },
    },
  ],
  exports: [PagosService],
})
export class PagosFalsoModule {}

@Controller('tienda')
export class TiendaController {
  constructor(private readonly pagos: PagosService) {}

  @Post('comprar')
  comprar(@Body() cuerpo: { importe: number }): { estado: string; referencia: string } {
    const cobro = this.pagos.cobrar(cuerpo.importe);
    return { estado: cobro.aprobado ? 'pagado' : 'rechazado', referencia: cobro.referencia };
  }
}

@Module({
  imports: [PagosModule],
  controllers: [TiendaController],
})
export class TiendaModule {}
