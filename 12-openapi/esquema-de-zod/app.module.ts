import { Module } from '@nestjs/common';
import { ResenasController } from './resenas.controller.js';

@Module({ controllers: [ResenasController] })
export class AppModule {}
