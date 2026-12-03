import { Module } from '@nestjs/common';
import { PedidosController } from './pedidos.controller.js';

@Module({
  controllers: [PedidosController],
})
export class AppModule {}
