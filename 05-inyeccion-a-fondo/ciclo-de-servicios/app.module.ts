import { Controller, Get, Injectable, Module } from '@nestjs/common';

// Wraps a type so TypeScript does not emit a runtime reference to the class.
export type Relation<T> = T;

// Exercise: ProfesoresService and CursosService need each other. Make the
// application start.
@Injectable()
export class ProfesoresService {
  constructor(private readonly cursos: Relation<CursosService>) {}

  nombre(): string {
    return 'Marta';
  }

  cursosDe(): string[] {
    return this.cursos.titulos();
  }
}

@Injectable()
export class CursosService {
  constructor(private readonly profesores: Relation<ProfesoresService>) {}

  titulos(): string[] {
    return ['Nest básico'];
  }

  profesor(): string {
    return this.profesores.nombre();
  }
}

@Controller('cursos')
export class CursosController {
  constructor(
    private readonly profesores: ProfesoresService,
    private readonly cursos: CursosService,
  ) {}

  @Get()
  ver() {
    return {
      profesor: this.cursos.profesor(),
      cursos: this.profesores.cursosDe(),
    };
  }
}

@Module({
  controllers: [CursosController],
  providers: [ProfesoresService, CursosService],
})
export class AppModule {}
