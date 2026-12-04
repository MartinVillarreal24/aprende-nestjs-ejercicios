import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CrearProductoDto {
  @ApiProperty()
  nombre: string;

  @ApiProperty()
  precio: number;

  @ApiProperty()
  costo: number;

  @ApiPropertyOptional()
  descripcion?: string;
}

// Todos los campos de CrearProductoDto, pero opcionales.
export class ActualizarProductoDto {}

// Solo nombre y precio.
export class ResumenProductoDto {}

// Todos menos costo.
export class ProductoPublicoDto {}
