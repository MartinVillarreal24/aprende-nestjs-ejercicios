import { forwardRef, Injectable, Module } from '@nestjs/common';
import { TiendaModule } from './tienda.module.js';

@Injectable()
export class InventarioService {
  existencias(): number {
    return 12;
  }
}

// Each module refers to the other one through forwardRef.
@Module({
  imports: [forwardRef(() => TiendaModule)],
  providers: [InventarioService],
  exports: [InventarioService],
})
export class InventarioModule {}
