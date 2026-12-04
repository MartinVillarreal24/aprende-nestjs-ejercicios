import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, GraphQLModule, ID, InterfaceType, ObjectType, Query, Resolver } from '@nestjs/graphql';

@InterfaceType({
  resolveType(valor) {
    return 'paginas' in valor ? Libro : Podcast;
  },
})
export abstract class Publicacion {
  @Field(() => ID)
  id: string;

  @Field()
  titulo: string;
}

@ObjectType({ implements: () => [Publicacion] })
export class Libro extends Publicacion {
  @Field()
  paginas: number;
}

@ObjectType({ implements: () => [Publicacion] })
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
