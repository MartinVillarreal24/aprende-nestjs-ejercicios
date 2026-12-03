export function aplicarDescuento(precio: number, porcentaje: number): number {
  if (precio < 0) {
    throw new RangeError('El precio no puede ser negativo');
  }
  if (porcentaje < 0 || porcentaje > 100) {
    throw new RangeError('El porcentaje debe estar entre 0 y 100');
  }
  const final = porcentaje === 0 ? 0 : precio * (1 - porcentaje / 100);
  return Math.round(final * 100) / 100;
}
