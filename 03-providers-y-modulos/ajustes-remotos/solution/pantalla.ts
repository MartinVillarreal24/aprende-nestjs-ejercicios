import { Inject, Injectable, Module } from '@nestjs/common';
import { setTimeout as esperar } from 'node:timers/promises';

export const URL_BASE = 'URL_BASE';
export const AJUSTES = 'AJUSTES';

export interface Ajustes {
  origen: string;
  tema: string;
}

// Simulates downloading the settings from a server.
export async function cargarAjustes(url: string): Promise<Ajustes> {
  await esperar(20);
  return { origen: url, tema: 'oscuro' };
}

@Injectable()
export class PantallaService {
  constructor(@Inject(AJUSTES) private readonly ajustes: Ajustes) {}

  descripcion(): string {
    return `${this.ajustes.tema} desde ${this.ajustes.origen}`;
  }
}

// Exercise: AJUSTES must be the result of cargarAjustes, called with the value
// of URL_BASE. Use an async factory that receives URL_BASE through inject.
@Module({
  providers: [
    PantallaService,
    { provide: URL_BASE, useValue: 'https://ejemplo.test/ajustes' },
    {
      provide: AJUSTES,
      useFactory: async (url: string) => cargarAjustes(url),
      inject: [URL_BASE],
    },
  ],
})
export class PantallaModule {}
