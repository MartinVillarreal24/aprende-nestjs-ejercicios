import { Controller, Get, Injectable, Module, Scope } from '@nestjs/common';

// A new EtiquetaService for each class that receives it.
@Injectable({ scope: Scope.TRANSIENT })
export class EtiquetaService {
  private texto = '';

  poner(texto: string): void {
    this.texto = texto;
  }

  leer(): string {
    return this.texto;
  }
}

@Injectable()
export class ProductosService {
  constructor(readonly etiqueta: EtiquetaService) {
    this.etiqueta.poner('productos');
  }
}

@Injectable()
export class UsuariosService {
  constructor(readonly etiqueta: EtiquetaService) {
    this.etiqueta.poner('usuarios');
  }
}

@Controller('etiquetas')
export class EtiquetasController {
  constructor(
    private readonly productos: ProductosService,
    private readonly usuarios: UsuariosService,
  ) {}

  @Get()
  ver() {
    return {
      productos: this.productos.etiqueta.leer(),
      usuarios: this.usuarios.etiqueta.leer(),
    };
  }
}

@Module({
  controllers: [EtiquetasController],
  providers: [EtiquetaService, ProductosService, UsuariosService],
})
export class AppModule {}
