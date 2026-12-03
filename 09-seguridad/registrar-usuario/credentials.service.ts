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

  // TODO: hash the password with the PasswordHasher and store the hash, never the password.
  // If the email is already registered answer null.
  async register(email: string, password: string): Promise<User | null> {
    const user = { id: String(this.rows.size + 1), email };
    this.rows.set(email, { user, passwordHash: password });
    return user;
  }

  // TODO: answer the user when email and password match, null otherwise. Always call
  // hasher.verify, even for an unknown email (pass it `undefined` as the stored hash):
  // that way an unknown email takes as long as a wrong password.
  async verify(email: string, password: string): Promise<User | null> {
    const found = this.rows.get(email);
    return found && found.passwordHash === password ? found.user : null;
  }

  // Used by the spec to look at what is stored.
  storedHashOf(email: string): string | undefined {
    return this.rows.get(email)?.passwordHash;
  }
}
