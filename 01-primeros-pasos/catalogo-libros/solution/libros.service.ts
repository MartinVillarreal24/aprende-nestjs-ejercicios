import { Injectable } from '@nestjs/common';

export interface Libro {
  titulo: string;
  destacado: boolean;
}

@Injectable()
export class LibrosService {
  private readonly libros: Libro[] = [
    { titulo: 'Rayuela', destacado: true },
    { titulo: 'Ficciones', destacado: false },
    { titulo: 'Pedro Páramo', destacado: true },
  ];

  todos(): Libro[] {
    return this.libros;
  }

  // Exercise: add a method destacados() that returns only the books with destacado: true.
  destacados(): Libro[] {
    return this.libros.filter((libro) => libro.destacado);
  }
}
