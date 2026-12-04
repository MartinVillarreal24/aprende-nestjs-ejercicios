import { Controller, Get, Module } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { ApiPaginada } from './paginada.decorator.js';

export class Producto {
  @ApiProperty()
  nombre: string;
}

export class Cliente {
  @ApiProperty()
  email: string;
}

@Controller()
export class ListadosController {
  @Get('productos')
  @ApiPaginada(Producto)
  productos() {
    return { total: 0, resultados: [] };
  }

  @Get('clientes')
  @ApiPaginada(Cliente)
  clientes() {
    return { total: 0, resultados: [] };
  }
}

@Module({ controllers: [ListadosController] })
export class AppModule {}
