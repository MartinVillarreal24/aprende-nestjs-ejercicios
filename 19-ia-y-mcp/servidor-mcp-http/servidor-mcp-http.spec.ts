import { Injectable } from '@nestjs/common';
import { McpModule, Tool } from '@nestjs/mcp';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { opcionesMcp } from './opciones-mcp.js';

@Injectable()
class EcoMcp {
  @Tool({ name: 'eco', description: 'Repite el texto', inputSchema: z.object({ texto: z.string() }) })
  eco({ texto }: { texto: string }) {
    return texto;
  }
}

describe('servidor-mcp-http', () => {
  it('un cliente MCP se conecta por HTTP a /herramientas y ve el nombre del servidor', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [McpModule.forRoot(opcionesMcp())],
      providers: [EcoMcp],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();

    const cliente = new Client({ name: 'prueba', version: '0.0.1' });
    const conexion = cliente
      .connect(new StreamableHTTPClientTransport(new URL(`${url}/herramientas`)))
      .then(() => 'conectado', (e: Error) => `no conectó: ${e.message}`);
    const estado = await conexion;

    expect(estado, 'El endpoint debería estar en /herramientas: usa `path: \'herramientas\'`.').toBe('conectado');
    expect(cliente.getServerVersion(), 'El servidor debería presentarse como { name: \'vivero\', version: \'1.0.0\' }.').toMatchObject({
      name: 'vivero',
      version: '1.0.0',
    });
    const resultado = await cliente.callTool({ name: 'eco', arguments: { texto: 'hola' } });
    expect(resultado.content).toEqual([{ type: 'text', text: 'hola' }]);

    await cliente.close();
    await app.close();
  });

  it('la ruta por defecto /mcp ya no existe', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [McpModule.forRoot(opcionesMcp())],
      providers: [EcoMcp],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();

    const respuesta = await fetch(`${url}/mcp`, { method: 'POST' });
    await app.close();

    expect(respuesta.status, 'Con `path: \'herramientas\'`, /mcp debería dar 404.').toBe(404);
  });
});
