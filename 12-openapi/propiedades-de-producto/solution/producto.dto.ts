import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Estado {
  Borrador = 'borrador',
  Publicado = 'publicado',
}

export class CrearProductoDto {
  @ApiProperty({ description: 'Nombre visible' })
  nombre: string;

  @ApiProperty({ minimum: 0 })
  precio: number;

  @ApiProperty({ type: [String] })
  etiquetas: string[];

  @ApiProperty({ enum: Estado })
  estado: Estado;

  @ApiPropertyOptional()
  descuento?: number;
}
