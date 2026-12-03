import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export interface Usuario {
  nombre: string;
  rol: string;
}

export const UsuarioActual = createParamDecorator((campo: keyof Usuario | undefined, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest<Request & { usuario?: Usuario }>();

  return campo ? req.usuario?.[campo] : req.usuario;
});
