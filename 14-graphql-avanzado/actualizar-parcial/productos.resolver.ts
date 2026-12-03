import { Args, Float, Mutation, ObjectType, Field, Query, Resolver } from '@nestjs/graphql';
import { ActualizarProductoInput } from './producto.inputs.js';

@ObjectType()
export class Producto {
  @Field()
  nombre: string;

  @Field(() => Float)
  precio: number;

  @Field()
  descripcion: string;
}

const actual: Producto = { nombre: 'Lámpara', precio: 30, descripcion: 'De mesa' };

@Resolver(() => Producto)
export class ProductosResolver {
  @Query(() => Producto)
  producto(): Producto {
    return actual;
  }

  @Mutation(() => Producto)
  actualizarProducto(@Args('cambios') cambios: ActualizarProductoInput): Producto {
    return { ...actual, ...cambios };
  }
}
