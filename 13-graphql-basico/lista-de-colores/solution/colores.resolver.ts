import { Int, Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class ColoresResolver {
  @Query(() => [String])
  colores(): string[] {
    return ['rojo', 'verde', 'azul'];
  }

  @Query(() => Int)
  anio(): number {
    return 2026;
  }
}
