import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';

const catalogo = new Map([
  ['helecho', { nombre: 'Helecho', precio: 12 }],
  ['cactus', { nombre: 'Cactus', precio: 8 }],
]);

// Expón este método como herramienta del modelo:
//  - nombre de la herramienta: 'buscar-producto'
//  - una descripción que explique qué hace
//  - entrada: un objeto con `nombre` (texto), con una descripción para el campo
@Injectable()
export class CatalogoTools {
  @AgentFunction()
  buscar(entrada: { nombre: string }) {
    return catalogo.get(entrada.nombre?.toLowerCase()) ?? null;
  }
}
