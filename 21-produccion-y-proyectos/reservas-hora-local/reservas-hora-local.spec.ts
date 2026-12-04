import { describe, expect, it } from 'vitest';
import { esZonaIana, localAUtc } from './hora.js';

const iso = (ms: number) => new Date(ms).toISOString();

describe('reservas-hora-local', () => {
  it('esZonaIana acepta nombres IANA y rechaza desfases y tonterías', () => {
    expect(esZonaIana('Europe/Madrid')).toBe(true);
    expect(esZonaIana('America/Argentina/Buenos_Aires')).toBe(true);
    expect(esZonaIana('+01:00'), 'Un desfase fijo no es una zona: no sabe nada del horario de verano.').toBe(false);
    expect(esZonaIana('Madrid')).toBe(false);
    expect(esZonaIana('')).toBe(false);
  });

  it('en invierno Madrid va una hora por delante de UTC', () => {
    expect(iso(localAUtc('Europe/Madrid', '2026-12-10', 540)), '09:00 en Madrid en diciembre son las 08:00 UTC.').toBe('2026-12-10T08:00:00.000Z');
  });

  it('en verano Madrid va dos horas por delante', () => {
    expect(iso(localAUtc('Europe/Madrid', '2026-07-10', 540)), '09:00 en Madrid en julio son las 07:00 UTC.').toBe('2026-07-10T07:00:00.000Z');
  });

  it('una zona al oeste de UTC, sin horario de verano', () => {
    expect(iso(localAUtc('America/Argentina/Buenos_Aires', '2026-12-10', 540))).toBe('2026-12-10T12:00:00.000Z');
  });

  it('el día que cambian los relojes sigue saliendo bien', () => {
    // 2026-03-29: Madrid goes from UTC+1 to UTC+2 at 02:00 (local time).
    expect(iso(localAUtc('Europe/Madrid', '2026-03-29', 60)), '01:00 local, antes del cambio: UTC+1.').toBe('2026-03-29T00:00:00.000Z');
    expect(iso(localAUtc('Europe/Madrid', '2026-03-29', 540)), '09:00 local, después del cambio: UTC+2.').toBe('2026-03-29T07:00:00.000Z');
    // 2026-10-25: back from UTC+2 to UTC+1.
    expect(iso(localAUtc('Europe/Madrid', '2026-10-25', 540))).toBe('2026-10-25T08:00:00.000Z');
  });

  it('los minutos cuentan', () => {
    expect(iso(localAUtc('Europe/Madrid', '2026-12-10', 570))).toBe('2026-12-10T08:30:00.000Z');
  });
});
