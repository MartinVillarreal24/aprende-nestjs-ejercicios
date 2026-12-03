import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';

export interface User {
  id: string;
  email: string;
}

interface Stored {
  user: User;
  passwordHash: string;
}

@Injectable()
export class CredentialsService {
  private readonly rows = new Map<string, Stored>();

  constructor(private readonly hasher: PasswordHasher) {}

  async register(email: string, password: string): Promise<User | null> {
    if (this.rows.has(email)) return null;
    const user = { id: String(this.rows.size + 1), email };
    this.rows.set(email, { user, passwordHash: await this.hasher.hash(password) });
    return user;
  }

  async verify(email: string, password: string): Promise<User | null> {
    const found = this.rows.get(email);
    const valid = await this.hasher.verify(password, found?.passwordHash);
    return valid && found ? found.user : null;
  }

  // Used by the spec to look at what is stored.
  storedHashOf(email: string): string | undefined {
    return this.rows.get(email)?.passwordHash;
  }
}
