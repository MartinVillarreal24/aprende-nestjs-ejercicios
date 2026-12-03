import { Module } from '@nestjs/common';
import { EstaticosController } from './estaticos.controller.js';

@Module({
  controllers: [EstaticosController],
})
export class AppModule {}
