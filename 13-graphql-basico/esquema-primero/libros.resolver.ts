import { Resolver } from '@nestjs/graphql';

interface LibroGuardado {
  id: string;
  titulo: string;
  paginas: number;
  autorId: string;
}

const AUTORES: Record<string, { nombre: string }> = {
  a1: { nombre: 'Ana Ruiz' },
  a2: { nombre: 'Leo Marín' },
};

const LIBROS: LibroGuardado[] = [
  { id: '1', titulo: 'Cocina de temporada', paginas: 120, autorId: 'a1' },
  { id: '2', titulo: 'Pan en casa', paginas: 90, autorId: 'a2' },
];

// Exercise: the schema lives in libros.graphql; connect these methods to it with the decorators
@Resolver('Libro')
export class LibrosResolver {
  libros(): LibroGuardado[] {
    return LIBROS;
  }

  libro(id: string): LibroGuardado | undefined {
    return LIBROS.find((libro) => libro.id === id);
  }

  autor(libro: LibroGuardado): { nombre: string } | undefined {
    return AUTORES[libro.autorId];
  }
}
