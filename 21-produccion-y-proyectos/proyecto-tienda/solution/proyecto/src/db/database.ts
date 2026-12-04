import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from './schema.js';

export type Database = LibSQLDatabase<typeof schema>;

// The connection is read when the module is built, not when the file is
// imported, so tests can point every application at its own file.
export const DatabaseModule = DrizzleModule.forRootAsync({
  useFactory: async () => {
    const db = drizzle({ connection: process.env.DATABASE_URL ?? 'file:dev.db', schema });
    await migrate(db, { migrationsFolder: './drizzle' });
    return { db };
  },
});
