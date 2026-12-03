import { Module } from '@nestjs/common';
import { CafeController } from './cafe.controller.js';

@Module({
  controllers: [CafeController],
})
export class AppModule {}
