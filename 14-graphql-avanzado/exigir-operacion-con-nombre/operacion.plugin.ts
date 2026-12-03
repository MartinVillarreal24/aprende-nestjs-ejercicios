import { Plugin } from '@nestjs/apollo';
import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';

// Reject every operation that has no name (for example `{ saludo }`).
// Throw a GraphQLError with the message `Pon nombre a la operación`,
// `extensions.code` equal to `OPERACION_ANONIMA`, and make the HTTP status 400.
@Plugin()
export class OperacionPlugin implements ApolloServerPlugin {
  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    return {
      async didResolveOperation() {},
    };
  }
}
