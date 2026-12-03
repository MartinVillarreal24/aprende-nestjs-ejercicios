import { Controller, Get } from '@nestjs/common';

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
  // Exercise: read the optional query parameters `categoria` and `maximo` and
  // return only the products of that category whose price is at most `maximo`.
  // Without parameters, return every product.
  @Get()
  buscar(): Producto[] {
    return PRODUCTOS;
  }
}
