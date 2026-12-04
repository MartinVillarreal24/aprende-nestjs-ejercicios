import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { OrdersService } from './orders.service.js';

const createOrderSchema = z.strictObject({
  description: z.string().min(1),
  amountCents: z.int().positive(),
});
type CreateOrder = z.infer<typeof createOrderSchema>;

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createOrderSchema }) body: CreateOrder) {
    return this.orders.create(user.id, body.description, body.amountCents);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    const order = await this.orders.findOwned(id, user.id);
    if (!order) throw new NotFoundException('Pedido no encontrado');
    return order;
  }
}
