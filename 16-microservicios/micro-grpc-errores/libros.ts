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
   * TODO: an id that is not a positive integer is an invalid argument (GrpcInvalidArgumentException);
   * an id that is valid but not in LIBROS is GrpcNotFoundException('No existe el libro <id>').
   */
  @GrpcMethod('Libros', 'Buscar')
  buscar(datos: { id: number }): Libro {
    return LIBROS.find((libro) => libro.id === datos.id) as Libro;
  }
}
