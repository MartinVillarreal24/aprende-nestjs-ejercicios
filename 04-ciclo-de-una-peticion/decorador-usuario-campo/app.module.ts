import { type CanActivate, type ExecutionContext, Controller, Get, Injectable, Module, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { type Usuario, UsuarioActual } from './usuario.decorator.js';

@Injectable()
class FalsaSesionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { usuario?: Usuario }>();
    req.usuario = { nombre: 'ana', rol: 'admin' };
    return true;
  }
}

@Controller('perfil')
@UseGuards(FalsaSesionGuard)
class PerfilController {
  @Get()
  completo(@UsuarioActual() usuario: Usuario) {
    return usuario;
  }

  @Get('rol')
  rol(@UsuarioActual('rol') rol: string) {
    return { rol };
  }
}

@Module({ controllers: [PerfilController] })
export class AppModule {}
