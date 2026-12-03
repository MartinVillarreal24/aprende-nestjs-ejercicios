// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';

interface PeticionConCabeceras {
  headers: Record<string, string | undefined>;
}

@Injectable({ scope: Scope.REQUEST })
export class SesionService {
  constructor(@Inject(REQUEST) private readonly peticion: PeticionConCabeceras) {}

  saludo(): string {
    const usuario = this.peticion.headers['x-usuario'];
    return usuario ? `Hola, ${usuario}` : 'Hola, visitante';
  }

  esAdmin(): boolean {
    return this.peticion.headers['x-rol'] === 'admin';
  }
}
