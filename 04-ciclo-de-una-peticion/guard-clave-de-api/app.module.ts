import { Controller, Get, Module, UseGuards } from '@nestjs/common';
import { ClaveApiGuard } from './clave-api.guard.js';

@Controller('informes')
@UseGuards(ClaveApiGuard)
class InformesController {
  @Get()
  listar() {
    return ['Ventas', 'Gastos'];
  }
}

@Module({ controllers: [InformesController] })
export class AppModule {}
