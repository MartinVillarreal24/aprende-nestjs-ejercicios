import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, ObjectType, Query, Resolver } from '@nestjs/graphql';

export enum Dificultad {
  FACIL = 'facil',
  MEDIA = 'media',
  DIFICIL = 'dificil',
}

// Exercise: GraphQL does not know the Dificultad enum yet; register it with the name 'Dificultad'

@ObjectType()
export class Plato {
  @Field()
  nombre: string;

  @Field(() => Dificultad)
  dificultad: Dificultad;
}

const PLATOS: Plato[] = [
  { nombre: 'Tostada', dificultad: Dificultad.FACIL },
  { nombre: 'Paella', dificultad: Dificultad.MEDIA },
  { nombre: 'Soufflé', dificultad: Dificultad.DIFICIL },
];

@Resolver(() => Plato)
export class PlatosResolver {
  @Query(() => [Plato])
  platos(@Args('dificultad', { type: () => Dificultad, nullable: true }) dificultad?: Dificultad): Plato[] {
    return dificultad ? PLATOS.filter((plato) => plato.dificultad === dificultad) : PLATOS;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [PlatosResolver],
})
export class AppModule {}
