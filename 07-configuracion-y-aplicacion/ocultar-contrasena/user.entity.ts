// Exercise: the password and the internal note must never leave the API.
// Mark both properties with the class-transformer decorator that removes
// them when the object is turned into the response.
export class UserEntity {
  id: number;
  nombre: string;
  password: string;
  notaInterna: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
