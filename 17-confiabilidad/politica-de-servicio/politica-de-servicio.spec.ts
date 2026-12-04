import { ResilienceModule } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ClienteTransportista, CotizadorService } from './cotizador.js';

describe('politica-de-servicio', () => {
  let cotizador: CotizadorService;
  let cliente: ClienteTransportista;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ResilienceModule.forRoot()],
      providers: [CotizadorService, ClienteTransportista],
    }).compile();
    await moduleRef.init();
    cotizador = moduleRef.get(CotizadorService);
    cliente = moduleRef.get(ClienteTransportista);
  });

  it('cotizar() devuelve el precio cuando el transportista responde a la primera', async () => {
    const resultado = await cotizador.cotizar('Lima');

    expect(resultado).toEqual({ destino: 'Lima', precio: 12 });
    expect(cliente.llamadas).toBe(1);
  });

  it('se recupera de dos fallos seguidos', async () => {
    cliente.fallosPendientes = 2;

    const resultado = await cotizador.cotizar('Lima');

    expect(resultado, 'Con 2 fallos y 3 intentos, el tercero debería devolver el precio. ¿Ejecutas la llamada dentro de politica.execute()?').toEqual({ destino: 'Lima', precio: 12 });
    expect(cliente.llamadas).toBe(3);
  });

  it('se rinde con el error original tras 3 intentos', async () => {
    cliente.fallosPendientes = Infinity;

    await expect(cotizador.cotizar('Lima'), 'Tras 3 intentos fallidos, cotizar() debería rechazar con el error del transportista.').rejects.toThrow('el transportista no responde');
    expect(cliente.llamadas, 'Deberían ser exactamente 3 llamadas.').toBe(3);
  });
});
