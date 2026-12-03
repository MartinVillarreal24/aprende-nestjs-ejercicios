import { Catch, type ArgumentsHost } from '@nestjs/common';
import type { GqlExceptionFilter } from '@nestjs/graphql';

export class SaldoInsuficienteError extends Error {}

// Catch SaldoInsuficienteError and answer with a GraphQLError (package `graphql`)
// that keeps the message and has:
//   extensions: { code: 'SALDO_INSUFICIENTE', campo: <name of the field being resolved> }
// The name of the field comes from GqlArgumentsHost.create(host).getInfo().fieldName.
@Catch()
export class SaldoFilter implements GqlExceptionFilter {
  catch(excepcion: unknown, _host: ArgumentsHost) {
    return excepcion;
  }
}
