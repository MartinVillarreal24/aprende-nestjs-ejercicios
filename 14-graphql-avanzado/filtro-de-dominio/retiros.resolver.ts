import { UseFilters } from '@nestjs/common';
import { Args, Field, Int, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';
import { SaldoFilter, SaldoInsuficienteError } from './dominio.filter.js';

@ObjectType()
export class Cuenta {
  @Field(() => Int)
  saldo: number;
}

@Resolver(() => Cuenta)
@UseFilters(SaldoFilter)
export class RetirosResolver {
  @Query(() => Cuenta)
  cuenta(): Cuenta {
    return { saldo: 100 };
  }

  @Mutation(() => Cuenta)
  retirar(@Args('monto', { type: () => Int }) monto: number): Cuenta {
    if (monto > 100) throw new SaldoInsuficienteError('Saldo insuficiente');
    return { saldo: 100 - monto };
  }

  @Mutation(() => Cuenta)
  fallar(): Cuenta {
    throw new Error('Algo se rompió');
  }
}
