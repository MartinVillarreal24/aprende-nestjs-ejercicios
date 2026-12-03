import { Plugin } from '@nestjs/apollo';
import { GraphQLError } from 'graphql';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

@Plugin()
export class OperacionPlugin implements ApolloServerPlugin {
  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      async didResolveOperation({ operationName }) {
        if (!operationName) {
          throw new GraphQLError('Pon nombre a la operación', {
            extensions: { code: 'OPERACION_ANONIMA', http: { status: 400 } },
          });
        }
      },
    };
  }
}
