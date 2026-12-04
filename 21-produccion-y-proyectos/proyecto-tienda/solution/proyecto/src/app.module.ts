import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { CartModule } from './cart/cart.module.js';
import { DatabaseModule } from './db/database.js';
import { OrdersModule } from './orders/orders.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, ProductsModule, CartModule, OrdersModule],
})
export class AppModule {}
