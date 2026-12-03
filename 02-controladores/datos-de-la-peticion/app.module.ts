import { Module } from '@nestjs/common';
import { HuellaController } from './huella.controller.js';

@Module({
  controllers: [HuellaController],
})
export class AppModule {}
