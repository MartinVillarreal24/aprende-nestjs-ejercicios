import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';

// Protects the MCP endpoint with an API key.
// It lets through only requests with the header `x-api-key: semilla`.
// Without it, Nest responds 403 before reading any MCP message.
@Injectable()
export class ClaveGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const peticion = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    return peticion.headers['x-api-key'] === 'semilla';
  }
}
