import { eq } from 'drizzle-orm';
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

const columnasPublicas = { id: users.id, email: users.email, role: users.role };

export class UsuariosRepo {
  constructor(private readonly db: Db) {}

  async crear(email: string, passwordHash: string, role: User['role'] = 'customer'): Promise<User | null> {
    const [usuario] = await this.db
      .insert(users)
      .values({ email, passwordHash, role })
      .onConflictDoNothing()
      .returning(columnasPublicas);
    return usuario ?? null;
  }

  async buscarCredenciales(email: string): Promise<{ user: User; passwordHash: string } | undefined> {
    const [fila] = await this.db.select().from(users).where(eq(users.email, email));
    return fila ? { user: { id: fila.id, email: fila.email, role: fila.role }, passwordHash: fila.passwordHash } : undefined;
  }

  async buscarPorId(id: number): Promise<User | null> {
    const [usuario] = await this.db.select(columnasPublicas).from(users).where(eq(users.id, id));
    return usuario ?? null;
  }
}
