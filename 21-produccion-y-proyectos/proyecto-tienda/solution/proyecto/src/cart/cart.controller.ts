import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import type { User } from '../auth/users.repository.js';
import { CartService } from './cart.service.js';

const quantitySchema = z.strictObject({ quantity: z.number().int().positive() });
type Quantity = z.infer<typeof quantitySchema>;

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@CurrentUser() user: User) {
    return this.cart.get(user.id);
  }

  @Put('items/:productId')
  setItem(
    @CurrentUser() user: User,
    @Param('productId', ParseIntPipe) productId: number,
    @Body({ schema: quantitySchema }) body: Quantity,
  ) {
    return this.cart.setItem(user.id, productId, body.quantity);
  }

  @HttpCode(204)
  @Delete('items/:productId')
  async removeItem(@CurrentUser() user: User, @Param('productId', ParseIntPipe) productId: number) {
    await this.cart.removeItem(user.id, productId);
  }
}
