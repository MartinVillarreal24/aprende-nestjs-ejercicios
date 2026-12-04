import { Module } from '@nestjs/common';
import { UtilesController } from './utiles.controller.js';

@Module({ controllers: [UtilesController] })
export class AppModule {}
