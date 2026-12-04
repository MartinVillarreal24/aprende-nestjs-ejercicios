import { Injectable, Module } from '@nestjs/common';

@Injectable()
export class PreciosService {
  precioDe(producto: string) {
    return producto === 'taza' ? 1500 : 500;
  }
}

@Module({
  providers: [PreciosService],
  exports: [PreciosService],
})
export class PreciosModule {}

@Injectable()
export class PedidosService {
  constructor(private readonly precios: PreciosService) {}

  total(productos: string[]) {
    return productos.reduce((suma, producto) => suma + this.precios.precioDe(producto), 0);
  }
}

@Module({
  imports: [PreciosModule],
  providers: [PedidosService],
})
export class PedidosModule {}

@Module({ imports: [PedidosModule] })
export class AppModule {}
