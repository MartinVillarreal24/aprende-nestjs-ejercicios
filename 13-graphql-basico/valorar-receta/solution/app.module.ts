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

@InputType()
export class ValoracionInput {
  @Field(() => ID)
  recetaId: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(5)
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

  @ResolveField(() => Float, { nullable: true })
  promedio(@Parent() receta: Receta): number | null {
    if (receta.valoraciones.length === 0) {
      return null;
    }
    return receta.valoraciones.reduce((suma, puntos) => suma + puntos, 0) / receta.valoraciones.length;
  }

  @Mutation(() => Receta, { nullable: true })
  valorar(@Args('datos') { recetaId, puntos }: ValoracionInput): Receta | undefined {
    const receta = this.recetas.find((candidata) => candidata.id === recetaId);
    receta?.valoraciones.push(puntos);
    return receta;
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
