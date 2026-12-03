import { Field, Float, InputType } from '@nestjs/graphql';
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

// Make every field of CrearProductoInput optional, keeping its validations.
// (Right now it is an exact copy, so every field is still required.)
@InputType()
export class ActualizarProductoInput extends CrearProductoInput {}
