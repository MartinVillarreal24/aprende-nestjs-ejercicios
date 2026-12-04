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

// All the fields of CrearProductoDto, but optional.
export class ActualizarProductoDto extends PartialType(CrearProductoDto) {}

// Only nombre and precio.
export class ResumenProductoDto extends PickType(CrearProductoDto, ['nombre', 'precio'] as const) {}

// All but costo.
export class ProductoPublicoDto extends OmitType(CrearProductoDto, ['costo'] as const) {}
