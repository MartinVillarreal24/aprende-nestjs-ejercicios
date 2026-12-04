import { ConflictException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DDL, bookings, reservar } from './reservas.js';

const HORA = 3_600_000;

describe('reservas-un-turno: reservar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'reservas-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(DDL);
    db = drizzle({ client });
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('la primera reserva de un turno se confirma', async () => {
    const reserva = await reservar(db, 1, 10, 1000 * HORA, 1001 * HORA);
    expect(reserva).toMatchObject({ resourceId: 1, userId: 10, status: 'confirmed' });
  });

  it('el mismo turno del mismo recurso ya no se puede reservar', async () => {
    await reservar(db, 1, 10, 1000 * HORA, 1001 * HORA);
    await expect(
      reservar(db, 1, 11, 1000 * HORA, 1001 * HORA),
      'Dos reservas confirmadas del mismo turno deberían dar ConflictException. Falta el índice único en DDL.',
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('otro turno o otro recurso a la misma hora sí se puede', async () => {
    await reservar(db, 1, 10, 1000 * HORA, 1001 * HORA);
    await expect(reservar(db, 1, 11, 1001 * HORA, 1002 * HORA), 'Turnos seguidos no chocan.').resolves.toBeDefined();
    await expect(reservar(db, 2, 11, 1000 * HORA, 1001 * HORA), 'Otro recurso a la misma hora no choca.').resolves.toBeDefined();
  });

  it('un turno cancelado se puede volver a reservar', async () => {
    const primera = await reservar(db, 1, 10, 1000 * HORA, 1001 * HORA);
    await db.update(bookings).set({ status: 'cancelled' }).where(eq(bookings.id, primera.id));
    await expect(
      reservar(db, 1, 11, 1000 * HORA, 1001 * HORA),
      'Una reserva cancelada no debe bloquear el turno: el índice solo vale para las confirmadas (WHERE status = \'confirmed\').',
    ).resolves.toMatchObject({ userId: 11 });
  });

  it('otros errores de la base de datos no se disfrazan de conflicto', async () => {
    const error = await reservar(db, 1, null as unknown as number, 1000 * HORA, 1001 * HORA).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error, 'Un user_id nulo es otro error: no debe convertirse en ConflictException.').not.toBeInstanceOf(ConflictException);
  });
});
