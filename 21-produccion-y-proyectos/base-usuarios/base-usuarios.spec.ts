import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UsuariosRepo, users } from './usuarios.js';

describe('base-usuarios: UsuariosRepo', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;
  let repo: UsuariosRepo;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'usuarios-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      "CREATE TABLE users (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, email text NOT NULL UNIQUE, password_hash text NOT NULL, role text DEFAULT 'customer' NOT NULL);",
    );
    db = drizzle({ client });
    repo = new UsuariosRepo(db);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('crear() devuelve el usuario sin su hash', async () => {
    const usuario = await repo.crear('ana@ejemplo.com', 'hash-secreto');
    expect(usuario, 'Debería devolver exactamente { id, email, role } y nunca passwordHash.').toEqual({ id: 1, email: 'ana@ejemplo.com', role: 'customer' });
    expect(await db.select().from(users)).toHaveLength(1);
  });

  it('crear() puede crear personal con el rol staff', async () => {
    expect(await repo.crear('staff@ejemplo.com', 'h', 'staff')).toMatchObject({ role: 'staff' });
  });

  it('un email repetido devuelve null y no cambia nada', async () => {
    await repo.crear('ana@ejemplo.com', 'primero');
    expect(await repo.crear('ana@ejemplo.com', 'segundo'), 'Un email ya registrado debería devolver null, no lanzar un error.').toBeNull();
    const filas = await db.select().from(users);
    expect(filas, 'No debe haber un segundo usuario.').toHaveLength(1);
    expect(filas[0].passwordHash, 'La contraseña del primero no debe cambiar.').toBe('primero');
  });

  it('buscarCredenciales() devuelve el usuario y el hash, o undefined', async () => {
    await repo.crear('ana@ejemplo.com', 'hash-ana');
    expect(await repo.buscarCredenciales('ana@ejemplo.com')).toEqual({
      user: { id: 1, email: 'ana@ejemplo.com', role: 'customer' },
      passwordHash: 'hash-ana',
    });
    expect(await repo.buscarCredenciales('nadie@ejemplo.com')).toBeUndefined();
  });

  it('buscarPorId() devuelve el usuario sin hash, o null', async () => {
    await repo.crear('ana@ejemplo.com', 'hash-ana');
    expect(await repo.buscarPorId(1)).toEqual({ id: 1, email: 'ana@ejemplo.com', role: 'customer' });
    expect(await repo.buscarPorId(99)).toBeNull();
  });
});
