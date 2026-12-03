import type { FieldMiddleware } from '@nestjs/graphql';

export const enmascararCorreo: FieldMiddleware = async (_ctx, next) => {
  const correo: string = await next();
  const [local, dominio] = correo.split('@');
  return `${local.slice(0, 2)}***@${dominio}`;
};
