import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Inject, Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, Mutation, ObjectType, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';

@ObjectType()
export class Mensaje {
  @Field()
  sala: string;

  @Field()
  texto: string;
}

@Resolver(() => Mensaje)
export class ChatResolver {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Query(() => Boolean)
  vivo(): boolean {
    return true;
  }

  @Mutation(() => Mensaje)
  async enviar(@Args('sala') sala: string, @Args('texto') texto: string): Promise<Mensaje> {
    const mensaje = { sala, texto };
    await this.pubSub.publish('mensajeNuevo', { mensajeNuevo: mensaje });
    return mensaje;
  }

  @Subscription(() => Mensaje, {
    filter: (payload: { mensajeNuevo: Mensaje }, variables: { sala: string }) => payload.mensajeNuevo.sala === variables.sala,
  })
  mensajeNuevo(@Args('sala') sala: string) {
    return this.pubSub.asyncIterableIterator('mensajeNuevo');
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
  providers: [{ provide: 'PUB_SUB', useValue: new PubSub() }, ChatResolver],
})
export class AppModule {}
