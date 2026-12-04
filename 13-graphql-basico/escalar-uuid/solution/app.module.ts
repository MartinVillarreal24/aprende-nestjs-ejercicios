import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLUUID } from 'graphql-scalars';
import { Args, Field, GraphQLModule, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Pedido {
  @Field(() => GraphQLUUID)
  id: string;

  @Field()
  cliente: string;
}

const PEDIDOS: Pedido[] = [{ id: '6f1c1b6e-3b5a-4d5e-9d57-2f5a3f9a7c10', cliente: 'Noelia' }];

@Resolver(() => Pedido)
export class PedidosResolver {
  @Query(() => Pedido, { nullable: true })
  pedido(@Args('id', { type: () => GraphQLUUID }) id: string): Pedido | undefined {
    return PEDIDOS.find((pedido) => pedido.id === id);
  }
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
