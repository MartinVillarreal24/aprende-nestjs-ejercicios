import { Module } from '@nestjs/common';
import { CuentaController } from './cuenta.controller.js';

@Module({ controllers: [CuentaController] })
export class AppModule {}
