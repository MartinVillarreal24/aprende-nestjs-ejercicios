import { describe, expect, it } from 'vitest';
import { FuenteConUsuario } from './fuente-con-usuario.js';

// The real gateway calls willSendRequest right before each request to a subgraph.
// Here we call it ourselves: no subgraph and no network are needed.
function enviar(context: Record<string, unknown>): Headers {
  const fuente = new FuenteConUsuario({ url: 'http://localhost:0/graphql' });
  const cabeceras = new Headers();
  const opciones = { request: { http: { headers: cabeceras } }, context } as unknown as Parameters<
    NonNullable<FuenteConUsuario['willSendRequest']>
  >[0];
  fuente.willSendRequest?.(opciones);
  return cabeceras;
}

describe('reenviar-usuario', () => {
  it('reenvía el usuario del contexto', () => {
    expect(enviar({ usuario: 'ana' }).get('x-usuario'), 'La cabecera x-usuario debería valer "ana".').toBe('ana');
  });

  it('usa "anonimo" cuando no hay usuario', () => {
    expect(enviar({}).get('x-usuario'), 'Sin usuario en el contexto, la cabecera debería ser "anonimo".').toBe('anonimo');
  });
});
