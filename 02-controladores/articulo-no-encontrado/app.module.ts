import { Module } from '@nestjs/common';
import { HerramientasController } from './herramientas.controller.js';

@Module({
  controllers: [HerramientasController],
})
export class AppModule {}
