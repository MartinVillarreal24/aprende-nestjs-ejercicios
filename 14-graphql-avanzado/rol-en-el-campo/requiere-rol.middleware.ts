import type { FieldMiddleware } from '@nestjs/graphql';

// Return a middleware that lets the field through only when the request has
// the header `x-rol` equal to `rol`. Otherwise it must throw a
// ForbiddenException with the message `Necesitas el rol <rol>`.
export const requiereRol = (rol: string): FieldMiddleware => {
  return async (_ctx, next) => next();
};
