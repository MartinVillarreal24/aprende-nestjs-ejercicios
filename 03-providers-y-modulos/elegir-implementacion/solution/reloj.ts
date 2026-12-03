import { Injectable, Provider } from '@nestjs/common';

@Injectable()
export class RelojService {
  ahora(): string {
    return 'hora real';
  }
}

@Injectable()
export class RelojFijo {
  ahora(): string {
    return '00:00';
  }
}

// Exercise: return the provider for RelojService. With the environment
// 'pruebas' it must use the RelojFijo class; with any other, RelojService itself.
export function proveedorDeReloj(entorno: string): Provider {
  return { provide: RelojService, useClass: entorno === 'pruebas' ? RelojFijo : RelojService };
}
