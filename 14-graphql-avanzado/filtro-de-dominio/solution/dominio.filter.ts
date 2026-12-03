import { Catch, type ArgumentsHost } from '@nestjs/common';
import { GqlArgumentsHost, type GqlExceptionFilter } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

export class SaldoInsuficienteError extends Error {}

@Catch(SaldoInsuficienteError)
export class SaldoFilter implements GqlExceptionFilter {
  catch(excepcion: SaldoInsuficienteError, host: ArgumentsHost) {
    const info = GqlArgumentsHost.create(host).getInfo();
    return new GraphQLError(excepcion.message, {
      extensions: { code: 'SALDO_INSUFICIENTE', campo: info.fieldName },
    });
  }
}
