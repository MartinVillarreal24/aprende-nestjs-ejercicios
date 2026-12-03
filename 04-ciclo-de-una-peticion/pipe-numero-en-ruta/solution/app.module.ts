import { Controller, Get, Module, Param, ParseIntPipe } from '@nestjs/common';

@Controller('articulos')
class ArticulosController {
  @Get(':id')
  uno(@Param('id', ParseIntPipe) id: number) {
    return { id, siguiente: id + 1 };
  }
}

@Module({ controllers: [ArticulosController] })
export class AppModule {}
