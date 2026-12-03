import { Controller, Get, Post } from '@nestjs/common';

@Controller('cursos')
export class CursosController {
  @Get()
  listar(): string[] {
    return ['Nest', 'TypeScript', 'SQL'];
  }

  @Get('populares')
  populares(): { nombre: string; alumnos: number } {
    return { nombre: 'Nest', alumnos: 1200 };
  }

  @Post()
  crear(): string {
    return 'Curso creado';
  }
}
