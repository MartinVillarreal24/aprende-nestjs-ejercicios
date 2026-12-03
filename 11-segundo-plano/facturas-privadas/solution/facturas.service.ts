import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';

@Injectable()
export class FacturasService {
  // Las facturas son privadas: viven en el disco llamado 'privado',
  // no en el disco por defecto.
  constructor(@InjectDisk('privado') private readonly disco: StorageDisk) {}

  async guardar(numero: string, texto: string): Promise<void> {
    await this.disco.put(`facturas/${numero}.txt`, texto);
  }

  async leer(numero: string): Promise<string> {
    try {
      return await this.disco.getText(`facturas/${numero}.txt`);
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) {
        throw new NotFoundException(`La factura ${numero} no existe`);
      }
      throw error;
    }
  }

  async archivar(anio: number): Promise<number> {
    const claves: string[] = [];
    for await (const entrada of this.disco.listAll({ prefix: 'facturas/' })) {
      claves.push(entrada.key);
    }
    for (const clave of claves) {
      await this.disco.move(clave, `archivo/${anio}/${clave.slice('facturas/'.length)}`);
    }
    return claves.length;
  }
}
