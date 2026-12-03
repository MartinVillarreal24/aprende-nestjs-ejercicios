import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class PedidoActualService {
  private readonly lineas: string[] = [];

  agregar(producto: string): void {
    this.lineas.push(producto);
  }

  productos(): string[] {
    return [...this.lineas].reverse();
  }
}
