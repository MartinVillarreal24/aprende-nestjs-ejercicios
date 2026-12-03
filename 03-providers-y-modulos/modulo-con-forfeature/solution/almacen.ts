import { DynamicModule, Inject, Injectable, Module } from '@nestjs/common';

export const tokenDeColeccion = (nombre: string) => `COLECCION_${nombre}`;
export const InjectColeccion = (nombre: string) => Inject(tokenDeColeccion(nombre));

export class Coleccion {
  readonly elementos: string[] = [];

  constructor(readonly nombre: string) {}
}

@Module({})
export class AlmacenModule {
  // Exercise: forFeature(nombre) returns a dynamic module that provides a
  // new Coleccion(nombre) under tokenDeColeccion(nombre) and exports that token.
  static forFeature(nombre: string): DynamicModule {
    const token = tokenDeColeccion(nombre);
    return {
      module: AlmacenModule,
      providers: [{ provide: token, useValue: new Coleccion(nombre) }],
      exports: [token],
    };
  }
}

@Injectable()
export class LibrosService {
  constructor(@InjectColeccion('libros') private readonly coleccion: Coleccion) {}

  agregar(titulo: string): string {
    this.coleccion.elementos.push(titulo);
    return `${this.coleccion.nombre}: ${this.coleccion.elementos.length}`;
  }
}

@Module({
  imports: [AlmacenModule.forFeature('libros')],
  providers: [LibrosService],
  exports: [LibrosService],
})
export class LibrosModule {}
