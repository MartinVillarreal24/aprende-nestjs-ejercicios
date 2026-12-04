import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository, type User } from './users.repository.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly users: UsersRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async register(email: string, password: string): Promise<User | null> {
    return this.users.create(email, await this.hasher.hash(password));
  }

  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.users.findCredentials(email);
    const valid = await this.hasher.verify(password, found?.passwordHash);
    return valid && found ? found.user : null;
  }
}
