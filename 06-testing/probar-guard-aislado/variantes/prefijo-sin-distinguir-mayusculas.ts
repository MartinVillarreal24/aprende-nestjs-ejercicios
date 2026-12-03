import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const peticion = contexto.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    const cabecera = peticion.headers['authorization'];
    if (!cabecera || !cabecera.toLowerCase().startsWith('bearer ')) {
      return false;
    }
    return cabecera.slice('Bearer '.length) === 'abc123';
  }
}
