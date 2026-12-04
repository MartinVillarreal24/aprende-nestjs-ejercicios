import { Module } from '@nestjs/common';
import { InternoController, RutasController } from './rutas.controller.js';

@Module({ controllers: [RutasController, InternoController] })
export class AppModule {}
