import { Module } from '@nestjs/common';
import { AvataresController } from './avatares.controller.js';

@Module({ controllers: [AvataresController] })
export class AppModule {}
