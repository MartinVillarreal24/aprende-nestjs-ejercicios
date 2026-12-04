import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, GraphQLModule, Query, Resolver } from '@nestjs/graphql';

// Exercise: turn this class into the arguments of `animales`: `saltar` (Int, default 0) and `limite` (Int, default 3)
export class PaginaArgs {
  saltar: number;
  limite: number;
}

const ANIMALES = ['gato', 'perro', 'loro', 'conejo', 'pez', 'tortuga'];

@Resolver()
export class AnimalesResolver {
  @Query(() => [String])
  animales(@Args() pagina: PaginaArgs): string[] {
    return ANIMALES.slice(pagina.saltar, pagina.saltar + pagina.limite);
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [AnimalesResolver],
})
export class AppModule {}
