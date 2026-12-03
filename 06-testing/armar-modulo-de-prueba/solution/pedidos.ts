// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { ConflictException, Injectable, Body, Controller, Post } from '@nestjs/common';

@Injectable()
export class InventarioService {
  private readonly stock = new Map<string, number>([
    ['cafe', 5],
    ['te', 0],
  ]);

  disponible(sku: string): number {
    return this.stock.get(sku) ?? 0;
  }

  reservar(sku: string, cantidad: number): void {
    if (this.disponible(sku) < cantidad) {
      throw new ConflictException(`No hay stock suficiente de ${sku}`);
    }
    this.stock.set(sku, this.disponible(sku) - cantidad);
  }
}

export interface Pedido {
  sku: string;
  cantidad: number;
  estado: 'confirmado';
}

@Injectable()
export class PedidosService {
  constructor(private readonly inventario: InventarioService) {}

  crear(sku: string, cantidad: number): Pedido {
    this.inventario.reservar(sku, cantidad);
    return { sku, cantidad, estado: 'confirmado' };
  }
}

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidos: PedidosService) {}

  @Post()
  crear(@Body() cuerpo: { sku: string; cantidad: number }): Pedido {
    return this.pedidos.crear(cuerpo.sku, cuerpo.cantidad);
  }
}
