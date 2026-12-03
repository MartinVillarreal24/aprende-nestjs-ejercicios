import { ForbiddenException } from '@nestjs/common';
import type { FieldMiddleware } from '@nestjs/graphql';

export const verificarRol: FieldMiddleware = async (ctx, next) => {
  const { info, context } = ctx;
  const exigido = info?.parentType.getFields()[info.fieldName].extensions?.rol;
  if (exigido && context.req.headers['x-rol'] !== exigido) {
    throw new ForbiddenException(`Necesitas el rol ${exigido}`);
  }
  return next();
};
