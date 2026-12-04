import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';

@Injectable()
export class FacturasService {
  // Invoices are private: they live on the disk named 'privado',
  // not on the default disk.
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
