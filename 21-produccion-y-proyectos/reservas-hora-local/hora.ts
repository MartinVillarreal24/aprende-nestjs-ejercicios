// Exercise: the clock of a booking system. Opening hours are local ("09:00 in Madrid") but
// bookings are stored as UTC instants, so you need to convert between them.

// Is this a real IANA time zone name such as "Europe/Madrid"? A fixed offset such as
// "+01:00" is NOT: it ignores daylight saving time.
export function esZonaIana(zona: string): boolean {
  throw new Error('Pendiente: implementa esZonaIana()');
}

// The UTC instant (milliseconds since 1970) of "minuteOfDay minutes after midnight, on
// `fecha` (YYYY-MM-DD), in `zona`". For example 540 is 09:00. It must be right on the days
// the clocks change: in Madrid, 2026-03-29 and 2026-10-25.
// Tip: Intl.DateTimeFormat with the timeZone option tells you the local date and time of an
// instant; the difference with UTC is the offset.
export function localAUtc(zona: string, fecha: string, minutoDelDia: number): number {
  throw new Error('Pendiente: implementa localAUtc()');
}
