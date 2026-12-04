import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module, type Type } from '@nestjs/common';
import { Field, GraphQLModule, Int, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Libro {
  @Field()
  titulo: string;
}

@ObjectType()
export class Socio {
  @Field()
  nombre: string;
}

// Exercise: the returned class must expose `elementos` (a list of `Clase`) and `total` (an Int) in the schema
export function Paginado<T>(Clase: Type<T>): Type<{ elementos: T[]; total: number }> {
  abstract class PaginaBase {
    elementos: T[];
    total: number;
  }

  return PaginaBase as Type<{ elementos: T[]; total: number }>;
}

@ObjectType()
export class PaginaDeLibros extends Paginado(Libro) {}

@ObjectType()
export class PaginaDeSocios extends Paginado(Socio) {}

@Resolver()
export class BibliotecaResolver {
  @Query(() => PaginaDeLibros)
  libros(): PaginaDeLibros {
    return { elementos: [{ titulo: 'Rayuela' }, { titulo: 'Ficciones' }], total: 40 };
  }

  @Query(() => PaginaDeSocios)
  socios(): PaginaDeSocios {
    return { elementos: [{ nombre: 'Irene' }], total: 1 };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [BibliotecaResolver],
})
export class AppModule {}
