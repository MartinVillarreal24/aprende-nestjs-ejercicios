import { Query, Resolver } from '@nestjs/graphql';
import { Cuenta } from './cuenta.model.js';

@Resolver(() => Cuenta)
export class CuentasResolver {
  @Query(() => Cuenta)
  cuenta(): Cuenta {
    return { titular: 'Marta', saldo: '1000', movimientos: '3 este mes' };
  }
}
