import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export interface Usuario {
  nombre: string;
}

export const UsuarioActual = createParamDecorator((_dato: unknown, contexto: ExecutionContext): Usuario => {
  return GqlExecutionContext.create(contexto).getContext().req.user;
});
