import { Module } from '@nestjs/common';
import { TareasModule } from './tareas/tareas.module.js';

@Module({
  imports: [TareasModule],
})
export class AppModule {}
