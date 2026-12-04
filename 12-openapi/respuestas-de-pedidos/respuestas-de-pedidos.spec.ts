import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('respuestas-de-pedidos', () => {
  let operacion: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const documento: any = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    operacion = documento.paths['/pedidos/{id}']?.get;
    await app.close();
  });

  it('agrupa la operación bajo la etiqueta "pedidos" y la resume', () => {
    expect(operacion?.tags, 'La operación debería llevar solo la etiqueta "pedidos": usa @ApiTags(\'pedidos\').').toEqual(['pedidos']);
    expect(operacion?.summary, 'El resumen debería ser "Consultar un pedido": usa @ApiOperation({ summary }).').toBe('Consultar un pedido');
  });

  it('describe la respuesta 200 con el modelo PedidoDto', () => {
    const respuesta = operacion?.responses?.['200'];

    expect(respuesta?.description, 'La respuesta 200 debería describirse como "El pedido".').toBe('El pedido');
    expect(
      respuesta?.content?.['application/json']?.schema,
      'La respuesta 200 debería referirse a PedidoDto: usa @ApiOkResponse({ type: PedidoDto }).',
    ).toEqual({ $ref: '#/components/schemas/PedidoDto' });
  });

  it('documenta el 404', () => {
    expect(operacion?.responses?.['404']?.description, 'Debería haber una respuesta 404 "El pedido no existe": usa @ApiNotFoundResponse.').toBe(
      'El pedido no existe',
    );
  });

  it('documenta la cabecera opcional X-Request-Id', () => {
    const cabecera = operacion?.parameters?.find((p: any) => p.name === 'X-Request-Id');

    expect(cabecera?.in, 'X-Request-Id debería ser un parámetro de cabecera: usa @ApiHeader.').toBe('header');
    expect(cabecera?.required, 'X-Request-Id debería ser opcional.').toBe(false);
  });
});
