import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Args, Field, Float, GraphQLModule, ID, InputType, Int, Mutation, ObjectType, Query, ResolveField, Resolver, Parent } from '@nestjs/graphql';
import { IsInt, Max, Min } from 'class-validator';

@ObjectType()
export class Receta {
  @Field(() => ID)
  id: string;

  @Field()
  titulo: string;

  valoraciones: number[];
}

// Exercise: add the mutation `valorar(datos: ValoracionInput!)` (points from 1 to 5, validated) that stores
// the points and returns the recipe, and the field `promedio` of Receta (null while it has no ratings)
@InputType()
export class ValoracionInput {
  @Field(() => ID)
  recetaId: string;

  @Field(() => Int)
  puntos: number;
}

@Resolver(() => Receta)
export class RecetasResolver {
  private readonly recetas: Receta[] = [
    { id: 'r1', titulo: 'Tortilla de patatas', valoraciones: [] },
    { id: 'r2', titulo: 'Gazpacho', valoraciones: [] },
  ];

  @Query(() => Receta, { nullable: true })
  receta(@Args('id', { type: () => ID }) id: string): Receta | undefined {
    return this.recetas.find((receta) => receta.id === id);
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [RecetasResolver, { provide: APP_PIPE, useValue: new ValidationPipe({ transform: true }) }],
})
export class AppModule {}
