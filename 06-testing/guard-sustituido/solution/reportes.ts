// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { CanActivate, ExecutionContext, Injectable, Controller, Get, UseGuards, Module } from '@nestjs/common';

@Injectable()
export class RolGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const peticion = contexto.switchToHttp().getRequest<{ headers: Record<string, string> }>();
    return peticion.headers['x-rol'] === 'admin';
  }
}

@Controller('reportes')
@UseGuards(RolGuard)
export class ReportesController {
  @Get('ventas')
  ventas(): { mes: string; total: number }[] {
    return [
      { mes: 'enero', total: 120 },
      { mes: 'febrero', total: 95 },
    ];
  }
}

@Module({ controllers: [ReportesController] })
export class ReportesModule {}
