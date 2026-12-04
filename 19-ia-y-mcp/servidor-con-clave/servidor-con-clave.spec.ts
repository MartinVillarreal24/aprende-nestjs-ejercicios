import { Injectable, UseGuards } from '@nestjs/common';
import { McpModule, Tool } from '@nestjs/mcp';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ClaveGuard } from './clave.guard.js';

@Injectable()
class EcoMcp {
  @Tool({ name: 'eco', description: 'Repite el texto', inputSchema: z.object({ texto: z.string() }) })
  eco({ texto }: { texto: string }) {
    return texto;
  }
}

async function arrancar() {
  const moduleRef = await Test.createTestingModule({
    imports: [McpModule.forRoot({ name: 'protegido', version: '1.0.0', decorators: [UseGuards(ClaveGuard)] })],
    providers: [EcoMcp, ClaveGuard],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.listen(0, '127.0.0.1');
  return { app, url: `${await app.getUrl()}/mcp` };
}

describe('servidor-con-clave', () => {
  it('sin la cabecera x-api-key responde 403', async () => {
    const { app, url } = await arrancar();

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    });
    await app.close();

    expect(respuesta.status, 'Sin clave, el guard debería rechazar la petición con 403.').toBe(403);
  });

  it('con una clave equivocada también responde 403', async () => {
    const { app, url } = await arrancar();

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'x-api-key': 'otra' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    });
    await app.close();

    expect(respuesta.status).toBe(403);
  });

  it('con la clave correcta un cliente MCP puede llamar a la herramienta', async () => {
    const { app, url } = await arrancar();

    const cliente = new Client({ name: 'prueba', version: '0.0.1' });
    await cliente.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { 'x-api-key': 'semilla' } } }));
    const resultado = await cliente.callTool({ name: 'eco', arguments: { texto: 'hola' } });
    await cliente.close();
    await app.close();

    expect(resultado.content).toEqual([{ type: 'text', text: 'hola' }]);
  });
});
