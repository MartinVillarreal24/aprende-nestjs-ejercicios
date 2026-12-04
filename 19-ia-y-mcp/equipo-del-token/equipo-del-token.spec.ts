import { Injectable } from '@nestjs/common';
import { McpModule, type McpTokenVerifier } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { TicketsMcp } from './tickets.mcp.js';

const RECURSO = 'http://127.0.0.1:3000/mcp';

// Verificador de mentira: el token es el nombre del equipo.
@Injectable()
class VerificadorDePrueba implements McpTokenVerifier {
  verifyAccessToken(token: string) {
    if (token !== 'facturacion' && token !== 'envios') return null;
    return {
      token,
      clientId: `agente-de-${token}`,
      scopes: ['tickets:leer'],
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      resource: new URL(RECURSO),
      extra: { equipo: token },
    };
  }
}

async function conectar(token: string) {
  const moduleRef = await Test.createTestingModule({
    imports: [
      McpModule.forRoot({
        name: 'ayuda',
        version: '1.0.0',
        auth: { verifier: VerificadorDePrueba, resource: RECURSO, authorizationServers: ['http://127.0.0.1:4000'] },
      }),
    ],
    providers: [TicketsMcp],
  }).compile();
  return connectMcpClient(moduleRef, { token });
}

const ids = (resultado: { content: unknown }) =>
  (JSON.parse((resultado.content as { text: string }[])[0]?.text ?? '[]') as { id: number }[]).map((t) => t.id);

describe('equipo-del-token', () => {
  it('facturación solo ve los tickets de facturación', async () => {
    const cliente = await conectar('facturacion');

    const resultado = await cliente.callTool({ name: 'buscar-tickets', arguments: { texto: '' } });

    expect(ids(resultado), 'Filtra por `ctx.authInfo?.extra?.equipo`: facturación debería ver 1001 y 1003.').toEqual([1001, 1003]);
    await cliente.close();
  });

  it('envíos solo ve los suyos, aunque busque algo de otro equipo', async () => {
    const cliente = await conectar('envios');

    const todos = await cliente.callTool({ name: 'buscar-tickets', arguments: { texto: '' } });
    const ajenos = await cliente.callTool({ name: 'buscar-tickets', arguments: { texto: 'cobro' } });

    expect(ids(todos), 'Envíos debería ver solo 1002.').toEqual([1002]);
    expect(ids(ajenos), 'Buscar \'cobro\' desde envíos no debería encontrar el ticket de facturación.').toEqual([]);
    await cliente.close();
  });
});
