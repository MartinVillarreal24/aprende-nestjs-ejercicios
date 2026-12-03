import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';

@Controller('orders')
export class OrdersController {
  constructor(private readonly i18n: I18nService) {}

  @Post()
  create(@Body() body: { cantidad: number }) {
    const items = this.i18n.translate('orders.items', { args: { count: body.cantidad } });
    return {
      message: this.i18n.translate('orders.confirmed', { args: { id: 1001, items } }),
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    throw new NotFoundException(this.i18n.translate('orders.notFound', { args: { id } }));
  }
}
