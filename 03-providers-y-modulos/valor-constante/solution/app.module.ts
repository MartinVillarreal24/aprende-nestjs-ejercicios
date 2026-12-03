import { Controller, Get, Inject, Injectable, Module } from '@nestjs/common';

@Injectable()
class PreciosService {
  constructor(@Inject('IVA') private readonly iva: number) {}

  conIva(precio: number): number {
    return Math.round(precio * (1 + this.iva) * 100) / 100;
  }
}

@Controller('precio')
class PreciosController {
  constructor(private readonly precios: PreciosService) {}

  @Get()
  cien() {
    return { final: this.precios.conIva(100) };
  }
}

// Exercise: register a provider whose token is the string 'IVA' and whose
// value is the number 0.21.
@Module({
  controllers: [PreciosController],
  providers: [PreciosService, { provide: 'IVA', useValue: 0.21 }],
})
export class AppModule {}
