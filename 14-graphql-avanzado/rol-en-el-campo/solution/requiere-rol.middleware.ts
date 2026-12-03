import { ForbiddenException } from '@nestjs/common';
import type { FieldMiddleware } from '@nestjs/graphql';

export const requiereRol = (rol: string): FieldMiddleware => {
  return async (ctx, next) => {
    if (ctx.context.req.headers['x-rol'] !== rol) {
      throw new ForbiddenException(`Necesitas el rol ${rol}`);
    }
    return next();
  };
};
