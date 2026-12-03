import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';

export interface User {
  id: string;
  email: string;
}

@Injectable()
export class UsersRepository {
  private readonly users: User[] = [
    { id: '1', email: 'ana@ejemplo.com' },
    { id: '2', email: 'luis@ejemplo.com' },
  ];

  findById(id: string): User | null {
    return this.users.find((user) => user.id === id) ?? null;
  }
}

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  // TODO: the token's `sub` is the user id. Return that user, or null when the token has no
  // `sub` or the user does not exist (null makes the request a 401).
  validate(claims: JwtClaims) {
    return null;
  }
}
