import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';

export class CrearClienteDto {
  @ApiProperty()
  nombre: string;

  @ApiProperty()
  email: string;
}

export class ActualizarClienteDto extends PartialType(CrearClienteDto) {}
