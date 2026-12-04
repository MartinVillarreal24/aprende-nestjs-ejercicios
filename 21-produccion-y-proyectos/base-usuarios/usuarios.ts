import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

type Db = LibSQLDatabase<Record<string, unknown>>;

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['customer', 'staff'] })
    .notNull()
    .default('customer'),
});

export interface User {
  id: number;
  email: string;
  role: 'customer' | 'staff';
}

export class UsuariosRepo {
  constructor(private readonly db: Db) {}

  // Exercise: create a user and return it WITHOUT its password hash ({ id, email, role }).
  // - If the email is already taken, return null instead of throwing.
  // - Let the unique index on email decide (INSERT ... ON CONFLICT DO NOTHING RETURNING).
  //   Looking for the email first and inserting later lets two simultaneous sign-ups for the
  //   same email both think it is free.
  async crear(email: string, passwordHash: string, role: User['role'] = 'customer'): Promise<User | null> {
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: what the sign-in needs: the user without the hash plus the hash itself,
  // { user: { id, email, role }, passwordHash }, or undefined when the email is unknown.
  async buscarCredenciales(email: string): Promise<{ user: User; passwordHash: string } | undefined> {
    throw new Error('Pendiente: implementa buscarCredenciales()');
  }

  // Exercise: the user by id (no hash), or null.
  async buscarPorId(id: number): Promise<User | null> {
    throw new Error('Pendiente: implementa buscarPorId()');
  }
}
