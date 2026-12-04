import { Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class SaludoResolver {
  @Query(() => String)
  saludo(): string {
    return 'hola';
  }
}
