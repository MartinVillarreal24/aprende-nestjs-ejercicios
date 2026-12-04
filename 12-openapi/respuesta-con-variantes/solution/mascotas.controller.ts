import { Controller, Get, Param } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, ApiProperty, getSchemaPath } from '@nestjs/swagger';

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

@ApiExtraModels(Gato, Perro)
@Controller('mascotas')
export class MascotasController {
  @Get(':id')
  @ApiOkResponse({ schema: { oneOf: [{ $ref: getSchemaPath(Gato) }, { $ref: getSchemaPath(Perro) }] } })
  una(@Param('id') id: string): Gato | Perro {
    return id === '1' ? { nombre: 'Misu', maulla: true } : { nombre: 'Rex', ladra: true };
  }
}
