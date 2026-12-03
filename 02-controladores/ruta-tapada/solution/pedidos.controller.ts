import { Controller, Get, Param } from '@nestjs/common';

@Controller('pedidos')
export class PedidosController {
  @Get('ultimo')
  ultimo(): string {
    return 'El último pedido';
  }

  @Get(':id')
  uno(@Param('id') id: string): string {
    return `Pedido ${id}`;
  }
}
