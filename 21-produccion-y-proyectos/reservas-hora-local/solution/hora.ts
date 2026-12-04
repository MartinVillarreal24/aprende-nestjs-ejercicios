export function esZonaIana(zona: string): boolean {
  // Node accepts "+01:00" as a time zone too, so the offsets are refused first.
  if (/^[+-]\d/.test(zona)) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

// Offset of a zone at an instant, in milliseconds (local time = UTC + offset).
function desfase(zona: string, utc: number): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(utc));
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)!.value);
  const comoUtc = Date.UTC(valor('year'), valor('month') - 1, valor('day'), valor('hour'), valor('minute'), valor('second'));
  return comoUtc - Math.floor(utc / 1000) * 1000;
}

export function localAUtc(zona: string, fecha: string, minutoDelDia: number): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const ingenua = Date.UTC(anio, mes - 1, dia, 0, minutoDelDia);
  // Two passes: the offset at the first guess may not be the offset at the answer
  // when a clock change falls in between.
  const primera = ingenua - desfase(zona, ingenua);
  return ingenua - desfase(zona, primera);
}
