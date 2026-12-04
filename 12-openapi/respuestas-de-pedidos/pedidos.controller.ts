import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class PedidoDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  total: number;
}

@Controller('pedidos')
export class PedidosController {
  @Get(':id')
  uno(@Param('id') id: string): PedidoDto {
    if (id !== '1') {
      throw new NotFoundException();
    }
    return { id: 1, total: 30 };
  }
}
