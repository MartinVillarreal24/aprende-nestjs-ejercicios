import { Resolver } from '@nestjs/graphql';

@Resolver()
export class HolaResolver {
  // Exercise: expose a query called `saludo` that returns the text '¡Hola, GraphQL!'
  saludo(): string {
    return '¡Hola, GraphQL!';
  }
}
