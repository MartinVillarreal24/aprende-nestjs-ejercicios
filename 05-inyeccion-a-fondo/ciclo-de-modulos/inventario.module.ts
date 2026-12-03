import { Injectable, Module } from '@nestjs/common';
import { TiendaModule } from './tienda.module.js';

@Injectable()
export class InventarioService {
  existencias(): number {
    return 12;
  }
}

// Exercise: TiendaModule and InventarioModule import each other.
@Module({
  imports: [TiendaModule],
  providers: [InventarioService],
  exports: [InventarioService],
})
export class InventarioModule {}
