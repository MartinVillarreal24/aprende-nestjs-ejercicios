import { Module } from '@nestjs/common';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Field, GraphQLModule, Int, ObjectType, Query, Resolver, type FieldMiddleware } from '@nestjs/graphql';

@ObjectType()
export class Categoria {
  @Field()
  nombre: string;
}

@ObjectType()
export class Producto {
  @Field()
  titulo: string;

  @Field(() => Int)
  unidades: number;

  @Field(() => Categoria)
  categoria: Categoria;
}

@Resolver(() => Producto)
export class CatalogoResolver {
  @Query(() => [Producto])
  productos(): Producto[] {
    return [
      { titulo: '  Cuaderno rayado ', unidades: 4, categoria: { nombre: ' Papelería  ' } },
    ];
  }
}

// 1. Make this middleware trim string values (leave any other value as it is).
export const recortar: FieldMiddleware = async (_ctx, next) => {
  return next();
};

// 2. Register it for every field of the schema (see forRoot below).
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
    }),
  ],
  providers: [CatalogoResolver],
})
export class AppModule {}
