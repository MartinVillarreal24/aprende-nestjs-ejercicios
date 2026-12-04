import { ConflictException, NotFoundException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cambiarRol, memberships } from './propietarios.js';

describe('saas-ultimo-propietario: cambiarRol', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'propietarios-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      'CREATE TABLE memberships (org_id integer NOT NULL, user_id integer NOT NULL, role text NOT NULL, PRIMARY KEY (org_id, user_id));',
    );
    db = drizzle({ client });
    await db.insert(memberships).values([
      { orgId: 1, userId: 1, role: 'owner' },
      { orgId: 1, userId: 2, role: 'member' },
      { orgId: 2, userId: 9, role: 'owner' },
    ]);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  const rol = async (orgId: number, userId: number) =>
    (await db.select().from(memberships).where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId))))[0]?.role;

  it('cambia el rol y devuelve la pertenencia actualizada', async () => {
    expect(await cambiarRol(db, 1, 2, 'admin')).toEqual({ orgId: 1, userId: 2, role: 'admin' });
    expect(await rol(1, 2)).toBe('admin');
  });

  it('el único propietario no puede dejar de serlo', async () => {
    await expect(cambiarRol(db, 1, 1, 'member'), 'Si es el único propietario debería lanzar ConflictException.').rejects.toBeInstanceOf(ConflictException);
    expect(await rol(1, 1), 'Su rol no debe cambiar.').toBe('owner');
  });

  it('con otro propietario, uno sí puede dejarlo', async () => {
    await cambiarRol(db, 1, 2, 'owner');
    await expect(cambiarRol(db, 1, 1, 'member')).resolves.toMatchObject({ role: 'member' });
    await expect(cambiarRol(db, 1, 2, 'member'), 'Ahora el que queda es el único propietario.').rejects.toBeInstanceOf(ConflictException);
  });

  it('los propietarios de otra organización no cuentan', async () => {
    await expect(cambiarRol(db, 1, 1, 'admin'), 'El propietario de la organización 2 no sustituye al de la 1.').rejects.toBeInstanceOf(ConflictException);
  });

  it('quien no es miembro da NotFoundException', async () => {
    await expect(cambiarRol(db, 1, 77, 'admin')).rejects.toBeInstanceOf(NotFoundException);
  });
});
