import { Injectable } from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';

@Injectable()
export class AvataresService {
  // StorageDisk es el disco por defecto del módulo de almacenamiento.
  constructor(private readonly disco: StorageDisk) {}

  // TODO: guarda `contenido` en la clave `avatares/<usuario>.png` indicando
  // que es una imagen (contentType 'image/png') y devuelve la URL pública
  // de ese archivo (this.disco.url(clave)).
  async guardar(usuario: number, contenido: Buffer): Promise<string> {
    return '';
  }

  // TODO: devuelve true si el usuario tiene avatar guardado.
  async tiene(usuario: number): Promise<boolean> {
    return false;
  }

  // TODO: borra el avatar del usuario. Si no tenía, no debe fallar.
  async quitar(usuario: number): Promise<void> {}

  // TODO: devuelve las claves de todos los avatares guardados (prefijo 'avatares/').
  async claves(): Promise<string[]> {
    return [];
  }
}
