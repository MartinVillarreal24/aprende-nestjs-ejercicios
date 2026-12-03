import { Module } from '@nestjs/common';
import { ReservasController } from './reservas.controller.js';

@Module({
  controllers: [ReservasController],
})
export class AppModule {}
