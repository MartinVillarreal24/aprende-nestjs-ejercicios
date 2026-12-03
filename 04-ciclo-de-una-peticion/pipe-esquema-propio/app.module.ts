import { Body, Controller, Module, Post } from '@nestjs/common';
import { type Esquema, EsquemaPipe } from './esquema.pipe.js';

interface Usuario {
  nombre: string;
  edad: number;
}

const esquemaUsuario: Esquema<Usuario> = (valor) => {
  const dato = (valor ?? {}) as Record<string, unknown>;
  const errores: string[] = [];
  if (typeof dato.nombre !== 'string' || dato.nombre.trim() === '') {
    errores.push('nombre debe ser un texto no vacío');
  }
  if (typeof dato.edad !== 'number' || !Number.isInteger(dato.edad) || dato.edad < 0) {
    errores.push('edad debe ser un entero mayor o igual que 0');
  }
  if (errores.length > 0) {
    return { errores };
  }
  return { valor: { nombre: (dato.nombre as string).trim(), edad: dato.edad as number } };
};

@Controller('usuarios')
class UsuariosController {
  @Post()
  crear(@Body(new EsquemaPipe(esquemaUsuario)) usuario: Usuario) {
    return usuario;
  }
}

@Module({ controllers: [UsuariosController] })
export class AppModule {}
