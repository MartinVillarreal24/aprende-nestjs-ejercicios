import { ApiProperty, ApiPropertyOptional, OmitType, PartialType, PickType } from '@nestjs/swagger';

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
export class ActualizarProductoDto extends PartialType(CrearProductoDto) {}

// Solo nombre y precio.
export class ResumenProductoDto extends PickType(CrearProductoDto, ['nombre', 'precio'] as const) {}

// Todos menos costo.
export class ProductoPublicoDto extends OmitType(CrearProductoDto, ['costo'] as const) {}
