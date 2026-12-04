import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Inject, Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, Mutation, ObjectType, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';

@ObjectType()
export class Aviso {
  @Field()
  texto: string;
}

@Resolver(() => Aviso)
export class AvisosResolver {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Query(() => Boolean)
  vivo(): boolean {
    return true;
  }

  @Mutation(() => Aviso)
  async publicarAviso(@Args('texto') texto: string): Promise<Aviso> {
    const aviso = { texto };
    await this.pubSub.publish('avisoNuevo', { avisoNuevo: aviso });
    return aviso;
  }

  @Subscription(() => Aviso)
  avisoNuevo() {
    return this.pubSub.asyncIterableIterator('avisoNuevo');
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
  providers: [{ provide: 'PUB_SUB', useValue: new PubSub() }, AvisosResolver],
})
export class AppModule {}
