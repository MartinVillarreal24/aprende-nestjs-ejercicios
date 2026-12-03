import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

// Only HTTP requests need the x-clave header; other contexts pass.
@Injectable()
export class ClaveGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }
    const peticion = context.switchToHttp().getRequest();
    return peticion.headers['x-clave'] === 'secreta';
  }
}
