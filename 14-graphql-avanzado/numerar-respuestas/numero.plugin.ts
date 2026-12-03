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
    // Complete willSendResponse: ask the counter for the next number and add it
    // to the response as `extensions: { peticion: <number> }`.
    return {
      async willSendResponse() {},
    };
  }
}
