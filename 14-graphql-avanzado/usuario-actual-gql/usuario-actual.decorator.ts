import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

export interface Usuario {
  nombre: string;
}

// The guard (autenticar.guard.ts) leaves the user in `req.user`.
// Build a parameter decorator that returns it inside a GraphQL resolver.
// In GraphQL there is no `switchToHttp()`: convert the context with
// GqlExecutionContext.create(contexto) and read it with getContext().
export const UsuarioActual = createParamDecorator((_dato: unknown, _contexto: ExecutionContext): Usuario => {
  return undefined as unknown as Usuario;
});
