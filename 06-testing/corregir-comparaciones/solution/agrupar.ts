// Unchanged: this file is copied here only so the solution compiles.
export function agruparPorInicial(palabras: string[]): Record<string, string[]> {
  const grupos: Record<string, string[]> = {};
  for (const palabra of palabras) {
    const inicial = palabra.charAt(0).toUpperCase();
    (grupos[inicial] ??= []).push(palabra);
  }
  return grupos;
}
