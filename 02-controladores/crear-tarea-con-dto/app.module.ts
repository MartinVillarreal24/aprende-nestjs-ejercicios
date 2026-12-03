import { Module } from '@nestjs/common';
import { TareasController } from './tareas.controller.js';

@Module({
  controllers: [TareasController],
})
export class AppModule {}
