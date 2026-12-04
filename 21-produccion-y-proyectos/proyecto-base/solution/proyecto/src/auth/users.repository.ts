import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { users } from '../db/schema.js';

export interface User {
  id: number;
  email: string;
  role: 'customer' | 'staff';
}

const publicColumns = { id: users.id, email: users.email, role: users.role };

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  // Returns null when the email is taken (the unique index decides, not a prior read).
  async create(email: string, passwordHash: string, role: User['role'] = 'customer') {
    const [user] = await this.db
      .insert(users)
      .values({ email, passwordHash, role })
      .onConflictDoNothing()
      .returning(publicColumns);
    return user ?? null;
  }

  async findById(id: number) {
    const [user] = await this.db.select(publicColumns).from(users).where(eq(users.id, id));
    return user ?? null;
  }

  async findCredentials(email: string) {
    const [row] = await this.db.select().from(users).where(eq(users.email, email));
    return row ? { user: { id: row.id, email: row.email, role: row.role }, passwordHash: row.passwordHash } : undefined;
  }
}
