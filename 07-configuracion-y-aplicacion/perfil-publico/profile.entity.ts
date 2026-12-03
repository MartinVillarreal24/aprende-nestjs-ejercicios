import { Exclude } from 'class-transformer';

export class RolEntity {
  id: number;
  nombre: string;
}

// Exercise: shape the response of a profile.
// - fullName: a computed property, "<nombre> <apellido>"
// - rol: the response shows only the role's name ("admin"), not the object
// - email: shown only when the handler serializes with the group "admin"
export class ProfileEntity {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolEntity;

  @Exclude()
  password: string;

  constructor(partial: Partial<ProfileEntity>) {
    Object.assign(this, partial);
  }
}
