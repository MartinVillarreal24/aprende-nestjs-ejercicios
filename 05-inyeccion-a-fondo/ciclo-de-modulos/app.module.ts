import { Module } from '@nestjs/common';
import { TiendaModule } from './tienda.module.js';

@Module({
  imports: [TiendaModule],
})
export class AppModule {}
