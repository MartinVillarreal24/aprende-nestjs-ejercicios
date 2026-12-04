import { Module } from '@nestjs/common';
import { MascotasController } from './mascotas.controller.js';

@Module({ controllers: [MascotasController] })
export class AppModule {}
