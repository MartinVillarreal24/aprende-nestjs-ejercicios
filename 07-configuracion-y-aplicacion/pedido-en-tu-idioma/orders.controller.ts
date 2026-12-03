import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';

@Controller('orders')
export class OrdersController {
  constructor(private readonly i18n: I18nService) {}

  // Exercise: answer in the language of the request.
  // The response is { message } where message is the "orders.confirmed" text.
  // Its {items} placeholder is filled with the "orders.items" text, which
  // needs the quantity as count.
  @Post()
  create(@Body() body: { cantidad: number }) {
    return { message: `Pedido #1001 (${body.cantidad})` };
  }

  // Exercise: the 404 message must be the "orders.notFound" text, with the id.
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    throw new NotFoundException(`Order ${id} not found`);
  }
}
