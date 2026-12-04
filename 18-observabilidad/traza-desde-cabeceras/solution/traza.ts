import { randomUUID } from 'node:crypto';

const PATRON_ID_DE_PETICION = /^[A-Za-z0-9._:-]{1,128}$/;
const PATRON_TRACEPARENT = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/;

// Decide con qué identificador de traza se registra una petición entrante.
//
//  1. Con `openTelemetry` activo y una cabecera `traceparent` válida, manda la traza
//     que nombra: su identificador de 32 hex se devuelve escrito como UUID (8-4-4-4-12).
//     Es válida si cumple PATRON_TRACEPARENT y ni la traza ni el tramo son todo ceros.
//  2. Si no, se adopta `x-request-id` cuando cumple PATRON_ID_DE_PETICION.
//  3. Si no, se genera un UUID nuevo.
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
