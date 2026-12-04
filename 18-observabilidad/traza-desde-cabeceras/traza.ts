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
  // TODO: implementa las tres reglas, en ese orden.
  void cabeceras;
  void openTelemetry;
  void PATRON_ID_DE_PETICION;
  void PATRON_TRACEPARENT;
  return randomUUID();
}
