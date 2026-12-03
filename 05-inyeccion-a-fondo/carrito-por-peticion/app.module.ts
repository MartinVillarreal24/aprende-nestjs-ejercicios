import { Controller, Injectable, Module, Param, Post } from '@nestjs/common';

// Exercise: every request must start with its own empty cart.
@Injectable()
export class CarritoService {
  private readonly productos: string[] = [];

  agregar(producto: string): string[] {
    this.productos.push(producto);
    return this.productos;
  }
}

@Controller('carrito')
export class CarritoController {
  constructor(private readonly carrito: CarritoService) {}

  @Post(':producto')
  agregar(@Param('producto') producto: string) {
    return this.carrito.agregar(producto);
  }
}

@Module({
  controllers: [CarritoController],
  providers: [CarritoService],
})
export class AppModule {}
