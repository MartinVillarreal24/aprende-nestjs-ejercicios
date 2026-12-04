import { Injectable } from '@nestjs/common';
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('tienda');

export interface Producto {
  id: number;
  nombre: string;
  categoriaId: number;
}

const PRODUCTOS: Producto[] = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  nombre: `producto-${i + 1}`,
  categoriaId: (i % 3) + 1,
}));
const CATEGORIAS = new Map([
  [1, 'cocina'],
  [2, 'jardín'],
  [3, 'ocio'],
]);

// Un "repositorio" cuyas consultas dejan un tramo 'db.query', como haría un driver instrumentado.
@Injectable()
export class Repositorio {
  async productos(): Promise<Producto[]> {
    return tracer.startActiveSpan('db.query', async (tramo) => {
      tramo.setAttribute('db.statement', 'SELECT * FROM productos');
      tramo.end();
      return PRODUCTOS;
    });
  }

  async categoria(id: number): Promise<string> {
    return tracer.startActiveSpan('db.query', async (tramo) => {
      tramo.setAttribute('db.statement', 'SELECT nombre FROM categorias WHERE id = ?');
      tramo.end();
      return CATEGORIAS.get(id)!;
    });
  }

  async categorias(ids: number[]): Promise<Map<number, string>> {
    return tracer.startActiveSpan('db.query', async (tramo) => {
      tramo.setAttribute('db.statement', 'SELECT id, nombre FROM categorias WHERE id IN (...)');
      tramo.end();
      return new Map(ids.map((id) => [id, CATEGORIAS.get(id)!]));
    });
  }
}

@Injectable()
export class CatalogoService {
  constructor(private readonly repositorio: Repositorio) {}

  // Regla de producción: GET /productos hace como máximo 2 consultas, tenga los productos que tenga.
  async listar() {
    const productos = await this.repositorio.productos();
    const categorias = await this.repositorio.categorias([
      ...new Set(productos.map((producto) => producto.categoriaId)),
    ]);
    return productos.map((producto) => ({
      id: producto.id,
      nombre: producto.nombre,
      categoria: categorias.get(producto.categoriaId)!,
    }));
  }
}
