import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsInt, IsString, Min, ValidateNested } from 'class-validator';

export class LineDto {
  @IsString()
  sku: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class CreateOrderDto {
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => LineDto)
  lineas: LineDto[];
}
