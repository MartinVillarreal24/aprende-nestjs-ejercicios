import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Inject, Module } from '@nestjs/common';
import { Args, Float, GraphQLModule, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';

@Resolver()
export class TemperaturaResolver {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Query(() => Boolean)
  vivo(): boolean {
    return true;
  }

  @Mutation(() => Boolean)
  async medir(@Args('grados', { type: () => Float }) grados: number): Promise<boolean> {
    // The event published on the topic is the bare number, not an object
    await this.pubSub.publish('temperatura', grados);
    return true;
  }

  // Exercise: the subscription must deliver texts like '21.5 °C', built from the number published on the topic
  @Subscription(() => String)
  temperatura() {
    return this.pubSub.asyncIterableIterator('temperatura');
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      subscriptions: { 'graphql-ws': true },
    }),
  ],
  providers: [{ provide: 'PUB_SUB', useValue: new PubSub() }, TemperaturaResolver],
})
export class AppModule {}
