import { Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class ColoresResolver {
  // Exercise: `colores` returns a list of texts and `anio` a whole number; fix their declared types
  @Query(() => String)
  colores(): string[] {
    return ['rojo', 'verde', 'azul'];
  }

  @Query(() => String)
  anio(): number {
    return 2026;
  }
}
