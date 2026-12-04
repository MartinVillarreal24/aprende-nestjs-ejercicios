import { Injectable, Module, Optional } from '@nestjs/common';

export class Opciones {
  prefijo = '[app]';
}

@Injectable()
export class RegistroBase {
  constructor(@Optional() readonly opciones?: Opciones) {}

  formatear(mensaje: string) {
    return `${this.opciones?.prefijo ?? ''} ${mensaje}`.trim();
  }
}

@Injectable()
export class RegistroDeAuditoria extends RegistroBase {
  constructor(@Optional() opciones?: Opciones) {
    super(opciones);
  }
}

@Module({ providers: [RegistroDeAuditoria] })
export class AppModule {}
