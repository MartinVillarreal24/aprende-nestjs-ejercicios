import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Args, Field, GraphQLModule, ID, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { Module } from '@nestjs/common';

@ObjectType()
export class Planta {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;
}

const PLANTAS: Planta[] = [
  { id: '1', nombre: 'Albahaca' },
  { id: '2', nombre: 'Menta' },
];

@Resolver(() => Planta)
export class PlantasResolver {
  @Query(() => [Planta])
  plantas(): Planta[] {
    return PLANTAS;
  }

  // Exercise: `planta(id: ID!)` returns the plant with that id, or null when there is none
  @Query(() => Planta)
  planta(id: string): Planta | undefined {
    return PLANTAS.find((planta) => planta.id === id);
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [PlantasResolver],
})
export class AppModule {}
