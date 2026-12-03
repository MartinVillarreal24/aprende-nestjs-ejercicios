import { type CanActivate, type ExecutionContext, Controller, Delete, Get, Injectable, Module, UseGuards } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return context.switchToHttp().getRequest<Request>().header('x-rol') === 'admin';
  }
}

@Controller('cuentas')
class CuentasController {
  @Get()
  listar() {
    return ['ana', 'luis'];
  }

  // Exercise: only administrators can delete
  @Delete(':nombre')
  borrar() {
    return { borrada: true };
  }
}

@Module({ controllers: [CuentasController] })
export class AppModule {}
