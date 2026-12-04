import { Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class HolaResolver {
  @Query(() => String)
  saludo(): string {
    return '¡Hola, GraphQL!';
  }
}
