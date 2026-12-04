export class CrearProductoDto {
  /** Visible name of the product */
  nombre: string;

  precio: number;

  etiquetas?: string[];
}
