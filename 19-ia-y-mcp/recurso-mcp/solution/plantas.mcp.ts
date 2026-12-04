import { Injectable, NotFoundException } from '@nestjs/common';
import { Resource, ResourceTemplate } from '@nestjs/mcp';

const plantas: Record<string, { nombre: string; luz: string }> = {
  helecho: { nombre: 'Helecho', luz: 'sombra' },
  cactus: { nombre: 'Cactus', luz: 'sol directo' },
};

@Injectable()
export class PlantasMcp {
  @Resource({ uri: 'plantas://lista', name: 'lista-de-plantas', mimeType: 'application/json' })
  lista() {
    return Object.keys(plantas);
  }

  // Publica cada planta como recurso: plantas://helecho, plantas://cactus...
  //  - es una plantilla de URI con la variable {id}
  //  - mimeType 'application/json'
  //  - si la planta no existe, lanza NotFoundException
  @ResourceTemplate({ uriTemplate: 'plantas://{id}', name: 'ficha-de-planta', mimeType: 'application/json' })
  ficha({ id }: { id: string }) {
    const planta = plantas[id];
    if (!planta) throw new NotFoundException(`No existe la planta ${id}`);
    return planta;
  }
}
