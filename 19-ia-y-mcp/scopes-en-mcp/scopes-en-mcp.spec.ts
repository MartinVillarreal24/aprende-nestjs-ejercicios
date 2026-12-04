import { Injectable } from '@nestjs/common';
import { McpModule, type McpTokenVerifier } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { JardinMcp } from './jardin.mcp.js';

const RECURSO = 'http://127.0.0.1:3000/mcp';

// Verificador de mentira: el "token" es el nombre de la persona.
@Injectable()
class VerificadorDePrueba implements McpTokenVerifier {
  verifyAccessToken(token: string) {
    const scopes: Record<string, string[]> = {
      lectora: ['jardin:leer'],
      jardinera: ['jardin:leer', 'jardin:escribir'],
    };
    if (!scopes[token]) return null;
    return {
      token,
      clientId: token,
      scopes: scopes[token],
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      resource: new URL(RECURSO),
    };
  }
}

async function conectar(token: string) {
  const moduleRef = await Test.createTestingModule({
    imports: [
      McpModule.forRoot({
        name: 'jardin',
        version: '1.0.0',
        auth: {
          verifier: VerificadorDePrueba,
          resource: RECURSO,
          authorizationServers: ['http://127.0.0.1:4000'],
          requiredScopes: ['jardin:leer'],
        },
      }),
    ],
    providers: [JardinMcp],
  }).compile();
  return connectMcpClient(moduleRef, { token });
}

describe('scopes-en-mcp', () => {
  it('quien solo lee puede listar pero no plantar', async () => {
    const cliente = await conectar('lectora');

    const lista = await cliente.callTool({ name: 'listar-plantas', arguments: {} });
    const error = await cliente.callTool({ name: 'plantar', arguments: { nombre: 'rosal' } }).catch((e: unknown) => e);

    expect(lista.isError).toBeFalsy();
    expect(error, 'Sin \'jardin:escribir\', plantar debería rechazarse con InsufficientScopeError.').toMatchObject({
      name: 'InsufficientScopeError',
      requiredScope: 'jardin:escribir',
    });
    await cliente.close();
  });

  it('quien tiene el permiso de escritura puede plantar', async () => {
    const cliente = await conectar('jardinera');

    const resultado = await cliente.callTool({ name: 'plantar', arguments: { nombre: 'rosal' } });

    expect(resultado.content).toEqual([{ type: 'text', text: 'Plantado: rosal' }]);
    await cliente.close();
  });
});
