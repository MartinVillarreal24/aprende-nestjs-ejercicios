import { Query, Resolver } from '@nestjs/graphql';
import { Empleado } from './empleado.model.js';

@Resolver(() => Empleado)
export class EmpleadosResolver {
  @Query(() => [Empleado])
  empleados(): Empleado[] {
    return [{ id: 1, nombre: 'Lucía', salario: 2400, notas: 'Entrega siempre a tiempo' }];
  }
}
