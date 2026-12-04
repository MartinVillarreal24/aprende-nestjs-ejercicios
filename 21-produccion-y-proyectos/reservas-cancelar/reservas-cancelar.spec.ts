import { ConflictException, NotFoundException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DIA, bookings, cancelar } from './cancelar.js';

const AHORA = Date.parse('2026-12-03T10:00:00Z');

describe('reservas-cancelar: cancelar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'cancelar-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      "CREATE TABLE bookings (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, user_id integer NOT NULL, starts_at integer NOT NULL, status text DEFAULT 'confirmed' NOT NULL);",
    );
    db = drizzle({ client });
    await db.insert(bookings).values([
      { userId: 1, startsAt: AHORA + 3 * DIA }, // 1: far away
      { userId: 1, startsAt: AHORA + DIA / 2 }, // 2: in 12 hours
      { userId: 1, startsAt: AHORA + 5 * DIA, status: 'cancelled' }, // 3: already cancelled
      { userId: 1, startsAt: AHORA + DIA + 1 }, // 4: just over a day
      { userId: 1, startsAt: AHORA + DIA }, // 5: exactly a day
    ]);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('cancela una reserva propia y lejana y devuelve la reserva cancelada', async () => {
    const reserva = await cancelar(db, AHORA, 1, 1);
    expect(reserva).toMatchObject({ id: 1, userId: 1, status: 'cancelled' });
  });

  it('la reserva de otra persona o inexistente es un NotFoundException', async () => {
    await expect(cancelar(db, AHORA, 2, 1), 'La reserva 1 es del usuario 1: para el usuario 2 es un 404.').rejects.toBeInstanceOf(NotFoundException);
    await expect(cancelar(db, AHORA, 1, 99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('con menos de un día de margen es un ConflictException y no se cancela', async () => {
    await expect(cancelar(db, AHORA, 1, 2)).rejects.toBeInstanceOf(ConflictException);
    await expect(cancelar(db, AHORA, 1, 5), 'Justo 24 horas no basta: debe faltar MÁS de un día.').rejects.toBeInstanceOf(ConflictException);
    await expect(cancelar(db, AHORA, 1, 4), 'Un milisegundo más de un día sí se puede.').resolves.toMatchObject({ status: 'cancelled' });
  });

  it('cancelar dos veces es un ConflictException', async () => {
    await cancelar(db, AHORA, 1, 1);
    await expect(cancelar(db, AHORA, 1, 1)).rejects.toBeInstanceOf(ConflictException);
    await expect(cancelar(db, AHORA, 1, 3)).rejects.toBeInstanceOf(ConflictException);
  });
});
