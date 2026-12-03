import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Producto {
  @Field()
  nombre: string;

  @Field(() => Int)
  precio: number;

  // Calculating the stock is expensive (it queries other systems):
  // give this field a complexity of 8 so queries that ask for it cost more.
  @Field(() => Int)
  existencias: number;
}
