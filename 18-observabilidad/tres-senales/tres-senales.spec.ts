import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PedidosService, TELEMETRIA, type Telemetria } from './senales.js';

class TelemetriaEnMemoria implements Telemetria {
  registros: { nivel: string; mensaje: string; atributos?: Record<string, unknown> }[] = [];
  contadores: string[] = [];
  tramos: string[] = [];

  registrar(nivel: 'info' | 'error', mensaje: string, atributos?: Record<string, unknown>) {
    this.registros.push({ nivel, mensaje, atributos });
  }

  contar(nombre: string) {
    this.contadores.push(nombre);
  }

  async tramo<T>(nombre: string, trabajo: () => Promise<T>): Promise<T> {
    this.tramos.push(nombre);
    return trabajo();
  }
}

describe('tres-senales', () => {
  let telemetria: TelemetriaEnMemoria;
  let pedidos: PedidosService;

  beforeEach(async () => {
    telemetria = new TelemetriaEnMemoria();
    const moduleRef = await Test.createTestingModule({
      providers: [PedidosService, { provide: TELEMETRIA, useValue: telemetria }],
    }).compile();
    pedidos = moduleRef.get(PedidosService);
  });

  it('un cobro correcto devuelve el recibo y deja las tres señales', async () => {
    const recibo = await pedidos.cobrar(7, 50);

    expect(recibo, 'cobrar() debería seguir devolviendo el recibo.').toBe('recibo-7');
    expect(telemetria.tramos, 'La traza: el cobro debería ir dentro del tramo "pedidos.cobrar".').toEqual([
      'pedidos.cobrar',
    ]);
    expect(telemetria.contadores, 'La métrica: debería contarse un "pedidos.cobrados".').toEqual([
      'pedidos.cobrados',
    ]);
    expect(telemetria.registros, 'El registro: una línea "info" con el pedidoId y el importe.').toHaveLength(1);
    expect(telemetria.registros[0]?.nivel).toBe('info');
    expect(telemetria.registros[0]?.atributos, 'El registro debería llevar pedidoId e importe como atributos.').toEqual({
      pedidoId: 7,
      importe: 50,
    });
  });

  it('un cobro rechazado registra el error, cuenta el rechazo y lanza', async () => {
    await expect(pedidos.cobrar(8, 0), 'Con un importe de 0, cobrar() debería lanzar un Error.').rejects.toThrow();

    expect(telemetria.contadores, 'Un rechazo suma "pedidos.rechazados", no "pedidos.cobrados".').toEqual([
      'pedidos.rechazados',
    ]);
    expect(telemetria.registros, 'Debería haber una sola línea de registro, de nivel "error".').toHaveLength(1);
    expect(telemetria.registros[0]?.nivel).toBe('error');
    expect(telemetria.registros[0]?.atributos, 'El error debería llevar el pedidoId.').toMatchObject({ pedidoId: 8 });
    expect(telemetria.tramos, 'Aun rechazado, el intento ocurre dentro del tramo "pedidos.cobrar".').toEqual([
      'pedidos.cobrar',
    ]);
  });
});
