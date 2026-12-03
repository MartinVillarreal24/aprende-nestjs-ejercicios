import { Module } from '@nestjs/common';
import { LigaController } from './liga.controller.js';

@Module({
  controllers: [LigaController],
})
export class AppModule {}
