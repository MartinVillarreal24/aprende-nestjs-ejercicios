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

@Plugin()
export class ErroresPlugin implements ApolloServerPlugin {
  constructor(private readonly registro: RegistroErroresService) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      didEncounterErrors: async ({ errors }) => {
        for (const error of errors) this.registro.anotar(error.message);
      },
    };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
    }),
  ],
  providers: [FallosResolver, RegistroErroresService, ErroresPlugin],
})
export class AppModule {}
