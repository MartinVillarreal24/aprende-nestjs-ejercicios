import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Libro, NuevoLibroInput } from './libro.types.js';

@Resolver(() => Libro)
export class LibrosResolver {
  private libros: Libro[] = [];

  @Query(() => [Libro], { name: 'libros' })
  listado(): Libro[] {
    return this.libros;
  }

  @Mutation(() => Libro)
  crearLibro(@Args('datos') datos: NuevoLibroInput): Libro {
    const libro = { id: this.libros.length + 1, ...datos } as Libro;
    this.libros.push(libro);
    return libro;
  }
}
