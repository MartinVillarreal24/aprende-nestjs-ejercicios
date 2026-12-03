import { Controller, Get, Param } from '@nestjs/common';

@Controller('pedidos')
export class PedidosController {
  // Exercise: GET /pedidos/ultimo never reaches its handler. Fix it without changing
  // the paths or the code inside the methods.
  @Get(':id')
  uno(@Param('id') id: string): string {
    return `Pedido ${id}`;
  }

  @Get('ultimo')
  ultimo(): string {
    return 'El último pedido';
  }
}
