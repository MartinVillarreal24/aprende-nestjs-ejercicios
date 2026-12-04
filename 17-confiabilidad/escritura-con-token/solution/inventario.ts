// A resource that protects itself with fencing tokens.
// A holder that paused and lost its lock may still send a late write: the token it carries is old.
export class Inventario {
  unidades = 0;
  tokenMasAlto = 0;

  // Returns true if the write was applied and false if it was refused.
  guardar(token: number, unidades: number): boolean {
    if (token < this.tokenMasAlto) return false;
    this.tokenMasAlto = token;
    this.unidades = unidades;
    return true;
  }
}
