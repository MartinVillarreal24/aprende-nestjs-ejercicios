import { Body, Controller, Post } from '@nestjs/common';
import { CreateOrderDto } from './create-order.dto.js';

@Controller('orders')
export class OrdersController {
  @Post()
  create(@Body() dto: CreateOrderDto) {
    return { lineas: dto.lineas.length };
  }
}
