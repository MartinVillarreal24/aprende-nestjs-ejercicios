// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';

@Injectable()
export class CatalogoService {
  private readonly precios = new Map<string, number>([
    ['cafe', 4.5],
    ['te', 3],
    ['galleta', 1.25],
  ]);

  precioDe(sku: string): number | undefined {
    return this.precios.get(sku);
  }
}

@Injectable()
export class CarritoService {
  private readonly lineas = new Map<string, number>();

  constructor(private readonly catalogo: CatalogoService) {}

  agregar(sku: string, cantidad: number): void {
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      throw new BadRequestException('La cantidad debe ser un entero positivo');
    }
    if (this.catalogo.precioDe(sku) === undefined) {
      throw new NotFoundException(`No existe el producto ${sku}`);
    }
    this.lineas.set(sku, (this.lineas.get(sku) ?? 0) + cantidad);
  }

  total(): number {
    let suma = 0;
    for (const [sku, cantidad] of this.lineas) {
      suma += (this.catalogo.precioDe(sku) ?? 0) * cantidad;
    }
    return suma;
  }
}
