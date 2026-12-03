import type { FieldMiddleware } from '@nestjs/graphql';

// Replace the body of this middleware so the email is masked:
// keep the first two characters of the part before the "@",
// then "***", then the domain. Example: ana.perez@correo.com -> an***@correo.com
export const enmascararCorreo: FieldMiddleware = async (_ctx, next) => {
  return next();
};
