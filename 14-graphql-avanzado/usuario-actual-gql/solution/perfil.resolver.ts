import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { AutenticarGuard } from './autenticar.guard.js';
import { UsuarioActual, type Usuario } from './usuario-actual.decorator.js';

@Resolver()
@UseGuards(AutenticarGuard)
export class PerfilResolver {
  @Query(() => String)
  saludo(@UsuarioActual() usuario: Usuario): string {
    return `Hola, ${usuario.nombre}`;
  }
}
