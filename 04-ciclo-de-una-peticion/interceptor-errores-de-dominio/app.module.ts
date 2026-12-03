import { Controller, Get, Module, UseInterceptors } from '@nestjs/common';
import { ErroresInterceptor, SinStockError } from './errores.interceptor.js';

@Controller('pedidos')
@UseInterceptors(ErroresInterceptor)
class PedidosController {
  @Get('agotado')
  agotado() {
    throw new SinStockError('lámpara');
  }

  @Get('roto')
  roto() {
    throw new Error('fallo inesperado');
  }
}

@Module({ controllers: [PedidosController] })
export class AppModule {}
