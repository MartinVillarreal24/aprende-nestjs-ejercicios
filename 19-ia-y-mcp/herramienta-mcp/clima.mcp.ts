import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';

@Injectable()
export class ClimaMcp {
  // Expón esta herramienta por MCP:
  //  - descripción: algo que explique que convierte grados Celsius a Fahrenheit
  //  - entrada: { celsius: número }, con una descripción en el campo
  // Devuelve un texto como '86 °F'.
  @Tool({ name: 'convertir-temperatura' })
  convertir(entrada: { celsius: number }) {
    return `${(entrada.celsius * 9) / 5 + 32} °F`;
  }
}
