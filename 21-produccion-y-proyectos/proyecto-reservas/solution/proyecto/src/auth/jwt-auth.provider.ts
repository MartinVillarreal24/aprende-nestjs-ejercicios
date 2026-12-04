import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { UsersRepository, type User } from './users.repository.js';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  // The user is read on every request, so a role change applies at once.
  validate({ sub }: JwtClaims) {
    return sub ? this.users.findById(Number(sub)) : null;
  }
}
