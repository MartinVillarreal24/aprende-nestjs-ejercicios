import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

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

@Resolver('Libro')
export class LibrosResolver {
  @Query('libros')
  libros(): LibroGuardado[] {
    return LIBROS;
  }

  @Query('libro')
  libro(@Args('id') id: string): LibroGuardado | undefined {
    return LIBROS.find((libro) => libro.id === id);
  }

  @ResolveField('autor')
  autor(@Parent() libro: LibroGuardado): { nombre: string } | undefined {
    return AUTORES[libro.autorId];
  }
}
