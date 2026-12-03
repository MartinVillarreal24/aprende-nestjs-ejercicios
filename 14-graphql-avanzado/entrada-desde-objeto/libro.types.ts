import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Libro {
  @Field(() => ID)
  id: number;

  @Field()
  titulo: string;

  @Field()
  autor: string;
}

// Build this input from Libro, without `id`, instead of copying its fields.
// For now it only has one field written by hand.
@InputType()
export class NuevoLibroInput {
  @Field()
  titulo: string;
}
