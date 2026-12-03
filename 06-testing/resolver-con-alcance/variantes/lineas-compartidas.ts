import { Injectable, Scope } from '@nestjs/common';

const compartidas: string[] = [];

@Injectable({ scope: Scope.REQUEST })
export class PedidoActualService {
  private readonly lineas: string[] = compartidas;

  agregar(producto: string): void {
    this.lineas.push(producto);
  }

  productos(): string[] {
    return [...this.lineas];
  }
}
