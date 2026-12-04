import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ID, ObjectType, Query, Resolver } from '@nestjs/graphql';

// Exercise: make Publicacion a GraphQL interface implemented by Libro and Podcast.
// The resolver returns plain objects, so the interface must say how to tell the two types apart.
export abstract class Publicacion {
  id: string;
  titulo: string;
}

@ObjectType()
export class Libro extends Publicacion {
  @Field()
  paginas: number;
}

@ObjectType()
export class Podcast extends Publicacion {
  @Field()
  minutos: number;
}

@Resolver()
export class CatalogoResolver {
  @Query(() => [Publicacion])
  catalogo(): Array<Libro | Podcast> {
    return [
      { id: 'l1', titulo: 'Rayuela', paginas: 600 },
      { id: 'p1', titulo: 'Cocina sonora', minutos: 45 },
    ];
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [CatalogoResolver],
})
export class AppModule {}
