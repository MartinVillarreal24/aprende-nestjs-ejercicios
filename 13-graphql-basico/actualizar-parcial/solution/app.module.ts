import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Args, Field, Float, GraphQLModule, ID, InputType, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Producto {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;

  @Field(() => Float)
  precio: number;
}

@InputType()
export class CambiosProductoInput {
  @Field({ nullable: true })
  nombre?: string;

  @Field(() => Float, { nullable: true })
  precio?: number;
}

@Resolver(() => Producto)
export class ProductosResolver {
  private readonly actual: Producto = { id: 'p1', nombre: 'Taza', precio: 8 };

  @Query(() => Producto)
  producto(): Producto {
    return this.actual;
  }

  @Mutation(() => Producto)
  actualizarProducto(@Args('cambios') cambios: CambiosProductoInput): Producto {
    const definidos = Object.entries(cambios).filter(([, valor]) => valor !== undefined);
    Object.assign(this.actual, Object.fromEntries(definidos));
    return this.actual;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [ProductosResolver, { provide: APP_PIPE, useValue: new ValidationPipe({ transform: true }) }],
})
export class AppModule {}
