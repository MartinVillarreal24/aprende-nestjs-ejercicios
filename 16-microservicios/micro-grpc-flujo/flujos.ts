import { Controller } from '@nestjs/common';
import { GrpcMethod, GrpcStreamMethod } from '@nestjs/microservices';
import { type Observable, from } from 'rxjs';

export interface Libro {
  id: number;
  titulo: string;
  autor: string;
}

const LIBROS: Libro[] = [
  { id: 1, titulo: 'Rayuela', autor: 'Cortázar' },
  { id: 2, titulo: 'Bestiario', autor: 'Cortázar' },
  { id: 3, titulo: 'El Aleph', autor: 'Borges' },
];

@Controller()
export class FlujosController {
  /** Server streaming: one message for every book of the author, in order. TODO: stop returning an empty stream. */
  @GrpcMethod('Libros', 'ListarPorAutor')
  listarPorAutor(datos: { autor: string }): Observable<Libro> {
    return from([]);
  }

  /**
   * Client streaming: the client sends many loans and gets ONE reply { total } with how many it sent.
   * TODO: count the messages of the stream and emit a single value when the stream completes.
   */
  @GrpcStreamMethod('Libros', 'Prestar')
  prestar(prestamos: Observable<{ libroId: number }>): Observable<{ total: number }> {
    return from([{ total: 0 }]);
  }
}
