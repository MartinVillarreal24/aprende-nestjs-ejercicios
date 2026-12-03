import { type CanActivate, type ExecutionContext, Controller, Get, Injectable, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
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

@Module({
  controllers: [PerfilController, AjustesController],
  providers: [{ provide: APP_GUARD, useClass: SesionGuard }],
})
export class AppModule {}
