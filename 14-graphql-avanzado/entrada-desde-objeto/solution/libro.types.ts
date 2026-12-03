import { Field, ID, InputType, ObjectType, OmitType } from '@nestjs/graphql';

@ObjectType()
export class Libro {
  @Field(() => ID)
  id: number;

  @Field()
  titulo: string;

  @Field()
  autor: string;
}

@InputType()
export class NuevoLibroInput extends OmitType(Libro, ['id'] as const, InputType) {}
