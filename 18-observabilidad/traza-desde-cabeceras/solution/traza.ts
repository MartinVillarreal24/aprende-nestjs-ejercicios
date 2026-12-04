import { randomUUID } from 'node:crypto';

const PATRON_ID_DE_PETICION = /^[A-Za-z0-9._:-]{1,128}$/;
const PATRON_TRACEPARENT = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/;

// Decides which trace identifier an incoming request is logged with.
//
//  1. With `openTelemetry` on and a valid `traceparent` header, the trace it names wins:
//     its 32-hex identifier is returned written as a UUID (8-4-4-4-12).
//     It is valid if it matches PATRON_TRACEPARENT and neither the trace nor the span is all zeros.
//  2. Otherwise, `x-request-id` is adopted when it matches PATRON_ID_DE_PETICION.
//  3. Otherwise, a new UUID is generated.
export function idDeTraza(cabeceras: Record<string, string>, openTelemetry: boolean): string {
  if (openTelemetry) {
    const partes = PATRON_TRACEPARENT.exec(cabeceras.traceparent ?? '');
    if (partes && !/^0+$/.test(partes[1]!) && !/^0+$/.test(partes[2]!)) {
      const hex = partes[1]!;
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  }

  const idDePeticion = cabeceras['x-request-id'];
  if (idDePeticion !== undefined && PATRON_ID_DE_PETICION.test(idDePeticion)) {
    return idDePeticion;
  }

  return randomUUID();
}
