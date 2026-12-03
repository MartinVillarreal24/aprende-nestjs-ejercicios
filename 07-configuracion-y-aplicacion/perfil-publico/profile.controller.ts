import { Controller, Get, SerializeOptions } from '@nestjs/common';
import { ProfileEntity } from './profile.entity.js';

const perfil = () =>
  new ProfileEntity({
    id: 1,
    nombre: 'Ana',
    apellido: 'Pérez',
    email: 'ana@ejemplo.com',
    password: 'secreta123',
    rol: { id: 2, nombre: 'admin' },
  });

@Controller('profile')
export class ProfileController {
  @Get()
  publico(): ProfileEntity {
    return perfil();
  }

  @Get('admin')
  @SerializeOptions({ groups: ['admin'] })
  paraAdmin(): ProfileEntity {
    return perfil();
  }
}
