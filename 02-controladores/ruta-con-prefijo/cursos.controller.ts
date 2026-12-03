import { Controller, Get, Post } from '@nestjs/common';

// Exercise: give this controller the path prefix 'cursos' and decorate the three methods:
// GET /cursos, GET /cursos/populares and POST /cursos.
@Controller()
export class CursosController {
  listar(): string[] {
    return ['Nest', 'TypeScript', 'SQL'];
  }

  populares(): { nombre: string; alumnos: number } {
    return { nombre: 'Nest', alumnos: 1200 };
  }

  crear(): string {
    return 'Curso creado';
  }
}
