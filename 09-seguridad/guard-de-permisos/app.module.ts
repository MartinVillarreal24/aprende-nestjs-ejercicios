import { CanActivate, Controller, Delete, ExecutionContext, Get, Injectable, Module, Post, UseGuards } from '@nestjs/common';
import { PermissionsGuard, RequirePermissions } from './permissions.guard.js';

// Stands in for the authentication guard: the "x-permissions" header becomes request.user.
@Injectable()
class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const header = request.headers['x-permissions'];
    request.user = { permissions: header ? String(header).split(',') : [] };
    return true;
  }
}

@UseGuards(FakeAuthGuard, PermissionsGuard)
@Controller('archivos')
class FilesController {
  @Get()
  listar() {
    return ['a.txt'];
  }

  @RequirePermissions('files:write')
  @Post()
  crear() {
    return { created: true };
  }

  @RequirePermissions('files:write', 'files:delete')
  @Delete()
  borrar() {
    return { deleted: true };
  }
}

@Module({ controllers: [FilesController] })
export class AppModule {}
