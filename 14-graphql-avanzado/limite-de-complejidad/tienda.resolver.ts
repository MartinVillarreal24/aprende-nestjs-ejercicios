import { Args, Field, Int, ObjectType, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Pedido {
  @Field()
  codigo: string;
}

@ObjectType()
export class Cliente {
  @Field()
  nombre: string;
}

@Resolver(() => Cliente)
export class TiendaResolver {
  @Query(() => Cliente)
  cliente(): Cliente {
    return { nombre: 'Marta' };
  }

  @ResolveField(() => [Pedido], {
    complexity: ({ args, childComplexity }) => childComplexity * (args.ultimos ?? 10),
  })
  pedidos(
    @Parent() _cliente: Cliente,
    @Args('ultimos', { type: () => Int, nullable: true }) ultimos?: number,
  ): Pedido[] {
    return Array.from({ length: ultimos ?? 10 }, (_, i) => ({ codigo: `P-${i + 1}` }));
  }
}
