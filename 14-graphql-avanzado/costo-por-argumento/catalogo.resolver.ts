import { Args, Field, Int, ObjectType, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Articulo {
  @Field()
  nombre: string;
}

@ObjectType()
export class Categoria {
  @Field()
  titulo: string;
}

@Resolver(() => Categoria)
export class CatalogoResolver {
  @Query(() => Categoria)
  categoria(): Categoria {
    return { titulo: 'Hogar' };
  }

  // Make the complexity of this field: (complexity of the selected fields of Articulo) * cantidad,
  // using 10 when `cantidad` is not given.
  @ResolveField(() => [Articulo])
  articulos(
    @Parent() _categoria: Categoria,
    @Args('cantidad', { type: () => Int, nullable: true }) cantidad?: number,
  ): Articulo[] {
    return Array.from({ length: cantidad ?? 10 }, (_, i) => ({ nombre: `Artículo ${i + 1}` }));
  }
}
