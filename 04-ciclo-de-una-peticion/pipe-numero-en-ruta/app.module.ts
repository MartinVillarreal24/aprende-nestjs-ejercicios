import { Controller, Get, Module, Param } from '@nestjs/common';

@Controller('articulos')
class ArticulosController {
  // Exercise: the route parameter arrives as text; make `id` a real number
  @Get(':id')
  uno(@Param('id') id: number) {
    return { id, siguiente: id + 1 };
  }
}

@Module({ controllers: [ArticulosController] })
export class AppModule {}
