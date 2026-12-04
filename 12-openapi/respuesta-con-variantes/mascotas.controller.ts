import { Controller, Get, Param } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class Gato {
  @ApiProperty()
  nombre: string;

  @ApiProperty()
  maulla: boolean;
}

export class Perro {
  @ApiProperty()
  nombre: string;

  @ApiProperty()
  ladra: boolean;
}

@Controller('mascotas')
export class MascotasController {
  @Get(':id')
  una(@Param('id') id: string): Gato | Perro {
    return id === '1' ? { nombre: 'Misu', maulla: true } : { nombre: 'Rex', ladra: true };
  }
}
