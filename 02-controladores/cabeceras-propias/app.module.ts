import { Module } from '@nestjs/common';
import { InformesController } from './informes.controller.js';

@Module({
  controllers: [InformesController],
})
export class AppModule {}
