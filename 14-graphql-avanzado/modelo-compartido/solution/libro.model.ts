import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Libro {
  @Field()
  id: number;

  @Field()
  titulo: string;

  @Field()
  paginas: number;
}
