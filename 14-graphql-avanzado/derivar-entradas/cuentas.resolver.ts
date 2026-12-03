import { Args, Mutation, ObjectType, Field, Query, Resolver } from '@nestjs/graphql';
import { CambiarCorreoInput, RegistroConOrigenInput, RegistroPublicoInput } from './cuentas.inputs.js';

@ObjectType()
export class Resultado {
  @Field()
  ok: boolean;
}

@Resolver(() => Resultado)
export class CuentasResolver {
  @Query(() => Resultado)
  estado(): Resultado {
    return { ok: true };
  }

  @Mutation(() => Resultado)
  cambiarCorreo(@Args('datos') _datos: CambiarCorreoInput): Resultado {
    return { ok: true };
  }

  @Mutation(() => Resultado)
  registrarse(@Args('datos') _datos: RegistroPublicoInput): Resultado {
    return { ok: true };
  }

  @Mutation(() => Resultado)
  registrarDesde(@Args('datos') _datos: RegistroConOrigenInput): Resultado {
    return { ok: true };
  }
}
