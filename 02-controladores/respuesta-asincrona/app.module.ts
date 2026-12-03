import { Module } from '@nestjs/common';
import { ClimaController } from './clima.controller.js';

@Module({
  controllers: [ClimaController],
})
export class AppModule {}
