import { Injectable } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  Args,
  Field,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
  Int,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';
import type { GraphQLSchema } from 'graphql';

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

export async function construirEsquema(): Promise<GraphQLSchema> {
  const app = await NestFactory.create(GraphQLSchemaBuilderModule, { logger: false });
  await app.init();
  const fabrica = app.get(GraphQLSchemaFactory);
  const esquema = await fabrica.create([CatalogoResolver]);
  await app.close();
  return esquema;
}
