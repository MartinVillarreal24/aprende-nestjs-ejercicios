import { Query, Resolver } from '@nestjs/graphql';
import { Usuario } from './usuario.model.js';

@Resolver(() => Usuario)
export class UsuariosResolver {
  @Query(() => [Usuario])
  usuarios(): Usuario[] {
    return [
      { id: 1, nombre: 'Ana', correo: 'ana.perez@correo.com' },
      { id: 2, nombre: 'Bo', correo: 'b@mail.org' },
    ];
  }
}
