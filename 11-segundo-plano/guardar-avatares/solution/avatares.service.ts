import { Injectable } from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';

@Injectable()
export class AvataresService {
  // StorageDisk es el disco por defecto del módulo de almacenamiento.
  constructor(private readonly disco: StorageDisk) {}

  private clave(usuario: number): string {
    return `avatares/${usuario}.png`;
  }

  async guardar(usuario: number, contenido: Buffer): Promise<string> {
    const clave = this.clave(usuario);
    await this.disco.put(clave, contenido, { contentType: 'image/png' });
    return this.disco.url(clave);
  }

  async tiene(usuario: number): Promise<boolean> {
    return this.disco.exists(this.clave(usuario));
  }

  async quitar(usuario: number): Promise<void> {
    await this.disco.delete(this.clave(usuario));
  }

  async claves(): Promise<string[]> {
    const pagina = await this.disco.list({ prefix: 'avatares/' });
    return pagina.entries.map((entrada) => entrada.key);
  }
}
