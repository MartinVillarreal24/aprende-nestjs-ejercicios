import { McpModule } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { PlantasMcp } from './plantas.mcp.js';

async function conectar() {
  const moduleRef = await Test.createTestingModule({
    imports: [McpModule.forRoot({ name: 'plantas', version: '1.0.0' })],
    providers: [PlantasMcp],
  }).compile();
  return connectMcpClient(moduleRef);
}

describe('recurso-mcp', () => {
  it('el servidor anuncia la plantilla plantas://{id}', async () => {
    const cliente = await conectar();

    const { resourceTemplates } = await cliente.listResourceTemplates();

    expect(
      resourceTemplates.map((t) => t.uriTemplate),
      'Decora `ficha()` con @ResourceTemplate({ uriTemplate: \'plantas://{id}\', ... }).',
    ).toEqual(['plantas://{id}']);
    await cliente.close();
  });

  it('leer plantas://helecho devuelve su ficha en JSON', async () => {
    const cliente = await conectar();

    const lectura = await cliente.readResource({ uri: 'plantas://helecho' }).catch((e: Error) => e);

    expect(lectura instanceof Error ? lectura.message : JSON.parse(String((lectura.contents[0] as { text: string }).text))).toEqual({
      nombre: 'Helecho',
      luz: 'sombra',
    });
    await cliente.close();
  });

  it('leer una planta que no existe falla', async () => {
    const cliente = await conectar();

    const error = await cliente.readResource({ uri: 'plantas://roble' }).catch((e: Error) => e);

    expect(error, 'Un recurso que no existe debería rechazar la lectura.').toBeInstanceOf(Error);
    await cliente.close();
  });
});
