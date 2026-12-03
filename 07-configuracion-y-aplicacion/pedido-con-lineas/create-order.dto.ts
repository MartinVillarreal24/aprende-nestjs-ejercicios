import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsInt, IsString, Min, ValidateNested } from 'class-validator';

export class LineDto {
  @IsString()
  sku: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

// Exercise: lines must be a non-empty array, and every element must be
// validated with the rules of LineDto.
export class CreateOrderDto {
  lineas: LineDto[];
}
