// A resource that protects itself with fencing tokens.
// A holder that paused and lost its lock may still send a late write: the token it carries is old.
export class Inventario {
  unidades = 0;
  tokenMasAlto = 0;

  // Returns true if the write was applied and false if it was refused.
  // TODO: rechaza (y devuelve false) toda escritura cuyo token sea MENOR que el más alto visto.
  // Si la aplicas, guarda las unidades y recuerda el token.
  guardar(token: number, unidades: number): boolean {
    this.unidades = unidades;
    return true;
  }
}
