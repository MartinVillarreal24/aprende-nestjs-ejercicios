import { Injectable } from '@nestjs/common';
import { Plugin } from '@nestjs/apollo';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

@Injectable()
export class ContadorService {
  private total = 0;

  siguiente(): number {
    this.total += 1;
    return this.total;
  }
}

@Plugin()
export class NumeroPlugin implements ApolloServerPlugin {
  constructor(private readonly contador: ContadorService) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      willSendResponse: async ({ response }) => {
        if (response.body.kind === 'single') {
          response.body.singleResult.extensions = {
            ...response.body.singleResult.extensions,
            peticion: this.contador.siguiente(),
          };
        }
      },
    };
  }
}
