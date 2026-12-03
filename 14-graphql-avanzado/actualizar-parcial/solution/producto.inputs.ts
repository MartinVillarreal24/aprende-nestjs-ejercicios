import { Field, Float, InputType, PartialType } from '@nestjs/graphql';
import { IsNotEmpty, Min } from 'class-validator';

@InputType()
export class CrearProductoInput {
  @Field()
  @IsNotEmpty()
  nombre: string;

  @Field(() => Float)
  @Min(0)
  precio: number;

  @Field()
  descripcion: string;
}

@InputType()
export class ActualizarProductoInput extends PartialType(CrearProductoInput) {}
