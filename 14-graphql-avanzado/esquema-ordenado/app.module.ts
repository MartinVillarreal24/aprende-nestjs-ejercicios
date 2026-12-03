import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Field, GraphQLModule, Int, ObjectType, Query, Resolver } from '@nestjs/graphql';

export const RUTA_ESQUEMA = join(tmpdir(), 'aprende-nestjs-esquema-ordenado.gql');

@ObjectType()
export class Ciudad {
  @Field()
  nombre: string;

  @Field(() => Int)
  habitantes: number;

  @Field()
  pais: string;
}

@Resolver(() => Ciudad)
export class CiudadesResolver {
  @Query(() => [Ciudad])
  ciudades(): Ciudad[] {
    return [];
  }
}

// The schema file is written to RUTA_ESQUEMA when the app starts.
// Make it come out sorted alphabetically (types, and the fields inside them).
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: RUTA_ESQUEMA,
    }),
  ],
  providers: [CiudadesResolver],
})
export class AppModule {}
