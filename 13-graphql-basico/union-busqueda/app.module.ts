import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Producto {
  @Field()
  nombre: string;

  @Field()
  precio: number;
}

@ObjectType()
export class Categoria {
  @Field()
  titulo: string;
}

// Exercise: `buscar` returns products and categories mixed; declare a union of both types for it

@Resolver()
export class BuscadorResolver {
  @Query(() => [Producto])
  buscar(@Args('texto') texto: string): Array<Producto | Categoria> {
    const todos: Array<Producto | Categoria> = [
      { nombre: 'Taza azul', precio: 9 },
      { titulo: 'Tazas' },
      { nombre: 'Plato hondo', precio: 12 },
    ];
    return todos.filter((resultado) => JSON.stringify(resultado).toLowerCase().includes(texto.toLowerCase()));
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [BuscadorResolver],
})
export class AppModule {}
