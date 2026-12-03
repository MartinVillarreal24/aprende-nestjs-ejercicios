// Exercise: return the port the server must listen on.
// `valor` is what the PORT environment variable holds: a text, or undefined when it is not set.
export function leerPuerto(valor: string | undefined): number {
  const puerto = Number(valor);

  return Number.isInteger(puerto) && puerto > 0 ? puerto : 3000;
}
