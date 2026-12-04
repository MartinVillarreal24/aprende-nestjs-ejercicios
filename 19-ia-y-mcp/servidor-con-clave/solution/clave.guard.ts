import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';

// Protege el endpoint MCP con una clave de API.
// Debe dejar pasar solo las peticiones con la cabecera `x-api-key: semilla`.
// Sin ella, Nest responde 403 antes de leer ningún mensaje MCP.
@Injectable()
export class ClaveGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const peticion = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    return peticion.headers['x-api-key'] === 'semilla';
  }
}
