import { Exclude } from 'class-transformer';

export class UserEntity {
  id: number;
  nombre: string;

  @Exclude()
  password: string;

  @Exclude()
  notaInterna: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
