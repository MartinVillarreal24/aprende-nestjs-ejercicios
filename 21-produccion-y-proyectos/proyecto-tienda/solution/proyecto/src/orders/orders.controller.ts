import { Controller, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Roles, RolesGuard } from '../auth/roles.js';
import type { User } from '../auth/users.repository.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
@UseGuards(RolesGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  checkout(@CurrentUser() user: User) {
    return this.orders.checkout(user.id);
  }

  @Get()
  list(@CurrentUser() user: User) {
    return this.orders.list(user.id);
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.orders.get(user.id, id);
  }

  @HttpCode(200)
  @Post(':id/cancel')
  cancel(@CurrentUser() user: User, @Param('id', ParseIntPipe) id: number) {
    return this.orders.cancel(user.id, id);
  }

  @Roles('staff')
  @HttpCode(200)
  @Post(':id/ship')
  ship(@Param('id', ParseIntPipe) id: number) {
    return this.orders.ship(id);
  }
}
