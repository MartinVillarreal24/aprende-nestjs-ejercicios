import { Injectable } from '@nestjs/common';
import type { GraphQLSchema } from 'graphql';
import { Args, Field, Int, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';

// A heavy dependency: it must NOT be created just to print the schema.
export const creados = { baseDeDatos: 0 };

@Injectable()
export class BaseDeDatos {
  constructor() {
    creados.baseDeDatos += 1;
  }
}

@ObjectType()
export class Disco {
  @Field()
  titulo: string;

  @Field(() => Int)
  pistas: number;
}

@Resolver(() => Disco)
export class CatalogoResolver {
  constructor(private readonly baseDeDatos: BaseDeDatos) {}

  @Query(() => [Disco])
  discos(): Disco[] {
    return [];
  }

  @Mutation(() => Disco)
  agregarDisco(@Args('titulo') titulo: string): Disco {
    return { titulo, pistas: 0 };
  }
}

// Return the GraphQL schema of CatalogoResolver, WITHOUT starting an HTTP
// server or Apollo, and without creating CatalogoResolver itself.
// Use NestFactory.create(GraphQLSchemaBuilderModule) and GraphQLSchemaFactory.
export async function construirEsquema(): Promise<GraphQLSchema> {
  void CatalogoResolver;
  throw new Error('Pendiente: construye el esquema');
}
