import { Module } from '@nestjs/common';
import { InicioController } from './inicio.controller.js';

@Module({
  controllers: [InicioController],
})
export class AppModule {}
