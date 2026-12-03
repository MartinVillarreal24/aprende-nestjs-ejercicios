import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Producto {
  @Field()
  nombre: string;

  @Field(() => Int)
  precio: number;

  @Field(() => Int, { complexity: 8 })
  existencias: number;
}
