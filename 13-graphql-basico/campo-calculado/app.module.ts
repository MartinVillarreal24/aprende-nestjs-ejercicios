import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Field, Float, GraphQLModule, ID, Int, ObjectType, Parent, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Pedido {
  @Field(() => ID)
  id: string;

  @Field(() => Int)
  unidades: number;

  @Field(() => Float)
  precioUnitario: number;
}

@Resolver(() => Pedido)
export class PedidosResolver {
  @Query(() => Pedido)
  pedido(): Pedido {
    return { id: 'p1', unidades: 3, precioUnitario: 2.5 };
  }

  // Exercise: add a field `total` to Pedido, calculated as unidades * precioUnitario
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [PedidosResolver],
})
export class AppModule {}
