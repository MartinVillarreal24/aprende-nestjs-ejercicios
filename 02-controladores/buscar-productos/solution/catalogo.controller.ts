import { Controller, Get, Query } from '@nestjs/common';

interface Producto {
  nombre: string;
  categoria: string;
  precio: number;
}

const PRODUCTOS: Producto[] = [
  { nombre: 'Cuaderno', categoria: 'papeleria', precio: 3.5 },
  { nombre: 'Lápiz', categoria: 'papeleria', precio: 0.8 },
  { nombre: 'Mochila', categoria: 'bolsos', precio: 25 },
  { nombre: 'Estuche', categoria: 'bolsos', precio: 6 },
];

@Controller('catalogo')
export class CatalogoController {
  @Get()
  buscar(
    @Query('categoria') categoria?: string,
    @Query('maximo') maximo?: string,
  ): Producto[] {
    return PRODUCTOS.filter(
      (producto) =>
        (categoria === undefined || producto.categoria === categoria) &&
        (maximo === undefined || producto.precio <= Number(maximo)),
    );
  }
}
