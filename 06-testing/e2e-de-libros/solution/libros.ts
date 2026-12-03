// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable, NotFoundException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query, Module } from '@nestjs/common';

export interface Libro {
  id: number;
  titulo: string;
  autor: string;
}

@Injectable()
export class LibrosService {
  private readonly libros: Libro[] = [
    { id: 1, titulo: 'Rayuela', autor: 'Cortázar' },
    { id: 2, titulo: 'Ficciones', autor: 'Borges' },
    { id: 3, titulo: 'El Aleph', autor: 'Borges' },
  ];
  private siguienteId = 4;

  listar(autor?: string): Libro[] {
    return autor ? this.libros.filter((libro) => libro.autor === autor) : [...this.libros];
  }

  obtener(id: number): Libro {
    const libro = this.libros.find((candidato) => candidato.id === id);
    if (!libro) {
      throw new NotFoundException(`No existe el libro ${id}`);
    }
    return libro;
  }

  crear(titulo: string, autor: string): Libro {
    const libro = { id: this.siguienteId++, titulo, autor };
    this.libros.push(libro);
    return libro;
  }

  borrar(id: number): void {
    const libro = this.obtener(id);
    this.libros.splice(this.libros.indexOf(libro), 1);
  }
}

@Controller('libros')
export class LibrosController {
  constructor(private readonly libros: LibrosService) {}

  @Get()
  listar(@Query('autor') autor?: string): Libro[] {
    return this.libros.listar(autor);
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number): Libro {
    return this.libros.obtener(id);
  }

  @Post()
  crear(@Body() cuerpo: { titulo: string; autor: string }): Libro {
    return this.libros.crear(cuerpo.titulo, cuerpo.autor);
  }

  @Delete(':id')
  @HttpCode(204)
  borrar(@Param('id', ParseIntPipe) id: number): void {
    this.libros.borrar(id);
  }
}

@Module({
  controllers: [LibrosController],
  providers: [LibrosService],
})
export class LibrosModule {}
