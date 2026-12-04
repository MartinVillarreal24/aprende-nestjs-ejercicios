import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver, Subscription } from '@nestjs/graphql';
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
      // Exercise: reject the WebSocket connection unless the client sends connection parameters { token: 'abierto' }
      subscriptions: { 'graphql-ws': true },
    }),
  ],
  providers: [LatidosResolver],
})
export class AppModule {}
