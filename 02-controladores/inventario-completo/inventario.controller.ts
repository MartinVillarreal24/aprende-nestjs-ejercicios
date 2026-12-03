import { Controller, Get } from '@nestjs/common';

export class CrearArticuloDto {
  nombre: string;
  stock: number;
}

export interface Articulo extends CrearArticuloDto {
  id: number;
}

@Controller('inventario')
export class InventarioController {
  private articulos: Articulo[] = [
    { id: 1, nombre: 'Tornillos', stock: 100 },
    { id: 2, nombre: 'Tuercas', stock: 80 },
  ];
  private siguienteId = 3;

  @Get()
  listar(): Articulo[] {
    return this.articulos;
  }

  // Exercise: complete the resource.
  // GET    /inventario/:id  the article with that id, or 404 (NotFoundException) if it does not exist
  // POST   /inventario      adds an article from the body (CrearArticuloDto) and returns it with its id (201)
  // DELETE /inventario/:id  removes it and answers 204 with no body; 404 if it does not exist
}
