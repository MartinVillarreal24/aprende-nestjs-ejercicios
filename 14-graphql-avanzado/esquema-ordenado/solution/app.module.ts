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

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: RUTA_ESQUEMA,
      sortSchema: true,
    }),
  ],
  providers: [CiudadesResolver],
})
export class AppModule {}
