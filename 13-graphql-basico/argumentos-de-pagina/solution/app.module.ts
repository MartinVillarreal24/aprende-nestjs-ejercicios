import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, ArgsType, Field, GraphQLModule, Int, Query, Resolver } from '@nestjs/graphql';

@ArgsType()
export class PaginaArgs {
  @Field(() => Int, { defaultValue: 0 })
  saltar: number;

  @Field(() => Int, { defaultValue: 3 })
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
