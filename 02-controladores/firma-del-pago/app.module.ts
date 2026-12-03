import { Module } from '@nestjs/common';
import { PagosController } from './pagos.controller.js';

@Module({
  controllers: [PagosController],
})
export class AppModule {}
