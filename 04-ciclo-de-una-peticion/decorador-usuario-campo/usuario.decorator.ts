import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export interface Usuario {
  nombre: string;
  rol: string;
}

export const UsuarioActual = createParamDecorator((campo: keyof Usuario | undefined, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest<Request & { usuario?: Usuario }>();

  // Exercise: with a field name return only that field of req.usuario; without it, the whole user
  return req.usuario;
});
