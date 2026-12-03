import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';

@Injectable()
export class FacturasService {
  // Las facturas son privadas: viven en el disco llamado 'privado',
  // no en el disco por defecto.
  constructor(private readonly disco: StorageDisk) {}

  // TODO: guarda `texto` en el disco 'privado' con la clave `facturas/<numero>.txt`.
  //       Cambia el constructor para inyectar ese disco con @InjectDisk('privado').
  async guardar(numero: string, texto: string): Promise<void> {}

  // TODO: devuelve el texto de la factura. Si no existe, lanza
  //       NotFoundException (captura StorageFileNotFoundError).
  async leer(numero: string): Promise<string> {
    return '';
  }

  // TODO: mueve cada archivo de `facturas/` a `archivo/<anio>/<mismo nombre>`
  //       y devuelve cuántos movió. Recorre el prefijo con `listAll`.
  async archivar(anio: number): Promise<number> {
    return 0;
  }
}
