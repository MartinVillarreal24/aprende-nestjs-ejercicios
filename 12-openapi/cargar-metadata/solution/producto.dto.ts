export class CrearProductoDto {
  /** Nombre visible del producto */
  nombre: string;

  precio: number;

  etiquetas?: string[];
}
