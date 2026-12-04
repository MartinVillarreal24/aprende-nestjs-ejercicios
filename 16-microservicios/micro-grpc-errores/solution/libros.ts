import { Controller } from '@nestjs/common';
import { GrpcInvalidArgumentException, GrpcMethod, GrpcNotFoundException } from '@nestjs/microservices';

export interface Libro {
  id: number;
  titulo: string;
}

const LIBROS: Libro[] = [
  { id: 1, titulo: 'Rayuela' },
  { id: 2, titulo: 'Bestiario' },
];

@Controller()
export class LibrosController {
  /**
   * Finds a book by id.
   * An id that is not a positive integer is an invalid argument (GrpcInvalidArgumentException);
   * an id that is valid but not in LIBROS is GrpcNotFoundException('No existe el libro <id>').
   */
  @GrpcMethod('Libros', 'Buscar')
  buscar(datos: { id: number }): Libro {
    if (!Number.isInteger(datos.id) || datos.id <= 0) {
      throw new GrpcInvalidArgumentException('El id debe ser un entero positivo');
    }
    const libro = LIBROS.find((l) => l.id === datos.id);
    if (!libro) {
      throw new GrpcNotFoundException(`No existe el libro ${datos.id}`);
    }
    return libro;
  }
}
