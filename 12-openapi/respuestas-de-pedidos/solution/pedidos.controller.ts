import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiHeader, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';

export class PedidoDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  total: number;
}

@ApiTags('pedidos')
@Controller('pedidos')
export class PedidosController {
  @Get(':id')
  @ApiOperation({ summary: 'Consultar un pedido' })
  @ApiHeader({ name: 'X-Request-Id', required: false })
  @ApiOkResponse({ description: 'El pedido', type: PedidoDto })
  @ApiNotFoundResponse({ description: 'El pedido no existe' })
  uno(@Param('id') id: string): PedidoDto {
    if (id !== '1') {
      throw new NotFoundException();
    }
    return { id: 1, total: 30 };
  }
}
