import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

// Exercise: only HTTP requests need the x-clave header. For any other kind of
// context (microservice messages, WebSockets) the guard must let it through.
@Injectable()
export class ClaveGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const peticion = context.switchToHttp().getRequest();
    return peticion.headers['x-clave'] === 'secreta';
  }
}
