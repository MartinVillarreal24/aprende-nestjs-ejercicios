import { Controller, HttpCode, Post } from '@nestjs/common';

const CLIENTES = [
  { id: 1, nombre: 'Ana' },
  { id: 2, nombre: 'Luis' },
  { id: 3, nombre: 'Marta' },
];

// Simulates a table too big to load at once: rows come one by one.
async function* leerClientes(): AsyncGenerator<{ id: number; nombre: string }> {
  for (const cliente of CLIENTES) {
    yield cliente;
  }
}

// Exercise: `POST /clientes/exportar` streams every customer as soon as it is read, one JSON
// object per line (NDJSON), without collecting them in an array. It must answer 200 (a POST answers
// 201 by default) and the content type must be `application/x-ndjson`.
@Controller('clientes')
export class ClientesController {
  @Post('exportar')
  @HttpCode(200)
  async *exportar(): AsyncGenerator<{ id: number; nombre: string }> {
    for await (const cliente of leerClientes()) {
      yield cliente;
    }
  }
}
