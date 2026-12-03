import type { FieldMiddleware } from '@nestjs/graphql';

// Fields of this schema are marked with `@Extensions({ rol: '...' })`.
// Read that extension from the schema (`info.parentType.getFields()[info.fieldName].extensions`)
// and, when the field has one, only let the request through if its `x-rol`
// header equals it. Otherwise throw a ForbiddenException with `Necesitas el rol <rol>`.
// Fields without the extension stay public.
export const verificarRol: FieldMiddleware = async (_ctx, next) => {
  return next();
};
