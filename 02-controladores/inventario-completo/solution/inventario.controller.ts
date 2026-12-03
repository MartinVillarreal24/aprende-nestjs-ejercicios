import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';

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

  @Get(':id')
  uno(@Param('id') id: string): Articulo {
    return this.buscar(Number(id));
  }

  @Post()
  crear(@Body() datos: CrearArticuloDto): Articulo {
    const articulo = { id: this.siguienteId++, ...datos };
    this.articulos.push(articulo);
    return articulo;
  }

  @Delete(':id')
  @HttpCode(204)
  borrar(@Param('id') id: string): void {
    const articulo = this.buscar(Number(id));
    this.articulos = this.articulos.filter((otro) => otro !== articulo);
  }

  private buscar(id: number): Articulo {
    const articulo = this.articulos.find((otro) => otro.id === id);
    if (!articulo) {
      throw new NotFoundException(`No existe el artículo ${id}`);
    }
    return articulo;
  }
}
