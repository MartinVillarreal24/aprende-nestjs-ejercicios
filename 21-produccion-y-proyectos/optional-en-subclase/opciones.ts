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

// Exercise: since Nest 12, a subclass that declares its own constructor no longer
// inherits the parent's @Optional() markers. This application does not start because
// nobody provides Opciones. Fix the subclass so that Opciones stays optional.
@Injectable()
export class RegistroDeAuditoria extends RegistroBase {
  constructor(opciones?: Opciones) {
    super(opciones);
  }
}

@Module({ providers: [RegistroDeAuditoria] })
export class AppModule {}
