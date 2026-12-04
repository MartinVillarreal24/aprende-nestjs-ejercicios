// Unchanged: this file is copied here only so the solution compiles.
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

// A fake payments module: it always approves and never reaches the internet.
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
