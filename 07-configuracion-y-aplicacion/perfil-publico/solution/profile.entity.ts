import { Exclude, Expose, Transform } from 'class-transformer';

export class RolEntity {
  id: number;
  nombre: string;
}

export class ProfileEntity {
  id: number;
  nombre: string;
  apellido: string;

  @Expose({ groups: ['admin'] })
  email: string;

  @Transform(({ value }: { value: RolEntity }) => value.nombre, { toPlainOnly: true })
  rol: RolEntity;

  @Exclude()
  password: string;

  @Expose()
  get fullName(): string {
    return `${this.nombre} ${this.apellido}`;
  }

  constructor(partial: Partial<ProfileEntity>) {
    Object.assign(this, partial);
  }
}
