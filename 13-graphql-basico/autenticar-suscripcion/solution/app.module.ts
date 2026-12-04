import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver, Subscription } from '@nestjs/graphql';
import type { Context } from 'graphql-ws';
import { PubSub } from 'graphql-subscriptions';

const pubSub = new PubSub();

@Resolver()
export class LatidosResolver {
  @Query(() => Boolean)
  vivo(): boolean {
    return true;
  }

  @Subscription(() => Number)
  latido() {
    return pubSub.asyncIterableIterator('latido');
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      subscriptions: {
        'graphql-ws': {
          onConnect: (contexto: Context) => contexto.connectionParams?.token === 'abierto',
        },
      },
    }),
  ],
  providers: [LatidosResolver],
})
export class AppModule {}
