// Offset of a time zone at a given instant, in milliseconds (local = utc + offset).
function offsetAt(timeZone: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

// "2026-12-10 at minute 540 in Europe/Madrid" -> the UTC instant.
export function localToUtc(timeZone: string, date: string, minuteOfDay: number): number {
  const [year, month, day] = date.split('-').map(Number);
  const naive = Date.UTC(year, month - 1, day, 0, minuteOfDay);
  // Two passes: the offset at the guess may differ from the offset at the answer around a clock change.
  const first = naive - offsetAt(timeZone, naive);
  return naive - offsetAt(timeZone, first);
}

// A UTC instant -> the local date and minute of day in that zone.
export function utcToLocal(timeZone: string, utcMs: number): { date: string; minuteOfDay: number } {
  const local = new Date(utcMs + offsetAt(timeZone, utcMs));
  return {
    date: local.toISOString().slice(0, 10),
    minuteOfDay: local.getUTCHours() * 60 + local.getUTCMinutes(),
  };
}

export function isIanaZone(value: string): boolean {
  // Node accepts "+01:00" as a time zone too, so the offsets are refused first.
  if (/^[+-]\d/.test(value)) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
