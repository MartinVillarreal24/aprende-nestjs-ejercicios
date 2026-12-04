import { Controller, Get, Module, Post } from '@nestjs/common';

@Controller('productos')
export class ProductosController {
  @Get()
  listar() {
    return [];
  }

  @Post()
  crear() {
    return {};
  }
}

@Module({ controllers: [ProductosController] })
export class AppModule {}
