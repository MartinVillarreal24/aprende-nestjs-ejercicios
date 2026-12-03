import { Controller, Get } from '@nestjs/common';
import { LibrosService } from './libros.service.js';

@Controller('libros')
export class LibrosController {
  constructor(private readonly librosService: LibrosService) {}

  @Get()
  todos() {
    return this.librosService.todos();
  }

  // Exercise: add the route GET /libros/destacados that uses LibrosService.destacados().
  @Get('destacados')
  destacados() {
    return this.librosService.destacados();
  }
}
