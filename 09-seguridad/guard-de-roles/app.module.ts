import { CanActivate, Controller, ExecutionContext, Get, Injectable, Module, UseGuards } from '@nestjs/common';
import { Roles, RolesGuard } from './roles.guard.js';

// Stands in for the authentication guard: the "x-roles" header becomes request.user.
@Injectable()
class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const header = request.headers['x-roles'];
    request.user = { roles: header ? String(header).split(',') : [] };
    return true;
  }
}

@UseGuards(FakeAuthGuard, RolesGuard)
@Roles('editor', 'admin')
@Controller('articulos')
class ArticlesController {
  @Get()
  listar() {
    return ['uno', 'dos'];
  }

  @Roles('admin')
  @Get('estadisticas')
  estadisticas() {
    return { lecturas: 10 };
  }
}

@UseGuards(FakeAuthGuard, RolesGuard)
@Controller('abierto')
class OpenController {
  @Get()
  ver() {
    return 'para todos';
  }
}

@Module({ controllers: [ArticlesController, OpenController] })
export class AppModule {}
