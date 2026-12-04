import { Query, Resolver } from '@nestjs/graphql';
import { Producto } from './producto.model.js';

@Resolver(() => Producto)
export class ProductosResolver {
  @Query(() => [Producto])
  productos(): Producto[] {
    return [{ nombre: 'Lámpara', precio: 30, existencias: 12 }];
  }
}
