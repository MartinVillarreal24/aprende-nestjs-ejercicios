import { Controller, Get, Module } from '@nestjs/common';

@Controller('catalogo')
export class CatalogoController {
  @Get()
  listar() {
    return [];
  }
}

@Module({ controllers: [CatalogoController] })
export class CatalogoModule {}

@Controller('admin')
export class AdminController {
  @Get('usuarios')
  usuarios() {
    return [];
  }
}

@Module({ controllers: [AdminController] })
export class AdminModule {}

@Module({ imports: [CatalogoModule, AdminModule] })
export class AppModule {}
