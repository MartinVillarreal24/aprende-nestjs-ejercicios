import { Controller, ForbiddenException, Get, Module, NotFoundException, Param } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { NoEncontradoFilter } from './no-encontrado.filter.js';

@Controller('libros')
class LibrosController {
  @Get('privados')
  privados() {
    throw new ForbiddenException();
  }

  @Get(':id')
  uno(@Param('id') id: string) {
    if (id !== '1') {
      throw new NotFoundException(`No existe el libro ${id}`);
    }
    return { id: 1, titulo: 'El nido' };
  }
}

@Module({
  controllers: [LibrosController],
  providers: [{ provide: APP_FILTER, useClass: NoEncontradoFilter }],
})
export class AppModule {}
