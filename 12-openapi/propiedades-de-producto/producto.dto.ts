export enum Estado {
  Borrador = 'borrador',
  Publicado = 'publicado',
}

export class CrearProductoDto {
  nombre: string;

  precio: number;

  etiquetas: string[];

  estado: Estado;

  descuento?: number;
}
