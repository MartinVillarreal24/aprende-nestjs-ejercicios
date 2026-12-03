import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

// This model is shared with a web frontend, which bundles it for the browser.
// There, `@nestjs/graphql` is replaced by a small shim that only has the
// decorators (Field, ObjectType, InputType...), and not ID, Int or Float.
// Change the model so the browser build works.
@ObjectType()
export class Libro {
  @Field(() => ID)
  id: number;

  @Field()
  titulo: string;

  @Field(() => Int)
  paginas: number;
}
