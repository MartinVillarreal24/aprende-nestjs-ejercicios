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

  // Publishes each plant as a resource: plantas://helecho, plantas://cactus...
  //  - it is a URI template with the variable {id}
  //  - mimeType 'application/json'
  //  - if the plant does not exist, it throws NotFoundException
  @ResourceTemplate({ uriTemplate: 'plantas://{id}', name: 'ficha-de-planta', mimeType: 'application/json' })
  ficha({ id }: { id: string }) {
    const planta = plantas[id];
    if (!planta) throw new NotFoundException(`No existe la planta ${id}`);
    return planta;
  }
}
