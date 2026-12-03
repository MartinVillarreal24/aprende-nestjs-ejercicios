import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export const Idioma = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  // Exercise: return the X-Idioma header of the request, or 'es' when it is missing
  return undefined;
});
