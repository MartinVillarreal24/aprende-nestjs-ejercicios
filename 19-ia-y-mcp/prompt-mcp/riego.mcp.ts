import { Injectable } from '@nestjs/common';
import { Prompt } from '@nestjs/mcp';

@Injectable()
export class RiegoMcp {
  // Publica una plantilla de mensaje con nombre 'plan-de-riego':
  //  - argumento: { planta: texto }
  //  - devuelve el texto 'Escribe un plan de riego semanal para: <planta>.'
  plan(argumentos: { planta: string }) {
    return `Escribe un plan de riego semanal para: ${argumentos.planta}.`;
  }
}
