import { NotFoundException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aceptar, invitar, invitations, memberships } from './invitacion.js';

describe('saas-invitacion: aceptar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'invitacion-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(`
      CREATE TABLE invitations (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, org_id integer NOT NULL, email text NOT NULL, role text NOT NULL, token_hash text NOT NULL UNIQUE);
      CREATE TABLE memberships (org_id integer NOT NULL, user_id integer NOT NULL, role text NOT NULL, PRIMARY KEY (org_id, user_id));
    `);
    db = drizzle({ client });
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('crea la pertenencia con el rol de la invitación', async () => {
    const token = await invitar(db, 4, 'bea@ejemplo.com', 'admin');
    const res = await aceptar(db, 20, 'bea@ejemplo.com', token);
    expect(res, 'Debería devolver { orgId: 4, role: "admin" }.').toEqual({ orgId: 4, role: 'admin' });
    expect(await db.select().from(memberships)).toEqual([{ orgId: 4, userId: 20, role: 'admin' }]);
  });

  it('el token se gasta: la segunda vez es un 404', async () => {
    const token = await invitar(db, 4, 'bea@ejemplo.com', 'member');
    await aceptar(db, 20, 'bea@ejemplo.com', token);
    await expect(aceptar(db, 20, 'bea@ejemplo.com', token), 'Un token ya usado debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
    expect(await db.select().from(invitations)).toEqual([]);
  });

  it('un token inventado es un 404', async () => {
    await expect(aceptar(db, 20, 'bea@ejemplo.com', 'no-existe-de-ningun-modo')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('otra persona no puede usarlo ni gastarlo', async () => {
    const token = await invitar(db, 4, 'bea@ejemplo.com', 'member');
    await expect(aceptar(db, 30, 'eva@ejemplo.com', token), 'Una invitación para otra dirección debería ser un 404.').rejects.toBeInstanceOf(NotFoundException);
    expect(await db.select().from(invitations), 'El intento de Eva no debe gastar la invitación de Bea.').toHaveLength(1);
    await expect(aceptar(db, 20, 'bea@ejemplo.com', token), 'Bea todavía debería poder aceptarla.').resolves.toEqual({ orgId: 4, role: 'member' });
  });
});
