export function agruparPorInicial(palabras: string[]): Record<string, string[]> {
  const grupos: Record<string, string[]> = {};
  for (const palabra of palabras) {
    const inicial = palabra.charAt(0).toUpperCase();
    (grupos[inicial] ??= []).push(palabra);
    grupos[inicial].sort();
  }
  return grupos;
}
