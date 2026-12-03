import { type CanActivate, type ExecutionContext, Controller, Get, Injectable, Module } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
class SesionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return Boolean(context.switchToHttp().getRequest<Request>().header('x-usuario'));
  }
}

@Controller('perfil')
class PerfilController {
  @Get()
  ver() {
    return { perfil: true };
  }
}

@Controller('ajustes')
class AjustesController {
  @Get()
  ver() {
    return { ajustes: true };
  }
}

// Exercise: apply SesionGuard to every route of the application
@Module({ controllers: [PerfilController, AjustesController] })
export class AppModule {}
