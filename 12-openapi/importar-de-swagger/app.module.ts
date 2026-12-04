import { Body, Controller, Module, Patch } from '@nestjs/common';
import { ActualizarClienteDto } from './cliente.dto.js';

@Controller('clientes')
export class ClientesController {
  @Patch()
  actualizar(@Body() dto: ActualizarClienteDto) {
    return dto;
  }
}

@Module({ controllers: [ClientesController] })
export class AppModule {}
