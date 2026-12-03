import { Injectable, Module } from '@nestjs/common';
import { Plugin, ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

@Injectable()
export class RegistroErroresService {
  readonly mensajes: string[] = [];

  anotar(mensaje: string) {
    this.mensajes.push(mensaje);
  }
}

@Resolver()
export class FallosResolver {
  @Query(() => String)
  fallar(): string {
    throw new Error('Fallo interno');
  }
}

// Complete didEncounterErrors so every error of the request is noted in the
// service (one call to `anotar` per error, with its message).
@Plugin()
export class ErroresPlugin implements ApolloServerPlugin {
  constructor(private readonly registro: RegistroErroresService) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      async didEncounterErrors() {},
    };
  }
}

// Then make sure the plugin is registered: a plugin that is not a provider does nothing.
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
    }),
  ],
  providers: [FallosResolver, RegistroErroresService],
})
export class AppModule {}
