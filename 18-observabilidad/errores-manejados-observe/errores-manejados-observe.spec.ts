import { Test } from '@nestjs/testing';
import { TracerService } from '@nestjs/observe';
import { beforeEach, describe, expect, it } from 'vitest';
import { FACTURACION, SincronizadorService, type Facturacion } from './sincronizar.js';

describe('errores-manejados-observe', () => {
  let capturados: { error: Error; etiquetas?: Record<string, unknown> }[];
  let fallar: boolean;
  let servicio: SincronizadorService;

  beforeEach(async () => {
    capturados = [];
    fallar = false;
    const facturacion: Facturacion = {
      async sincronizar() {
        if (fallar) throw new Error('facturación caída');
      },
    };
    const tracerFalso = {
      async captureError(error: Error, etiquetas?: Record<string, unknown>) {
        capturados.push({ error, etiquetas });
      },
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        SincronizadorService,
        { provide: FACTURACION, useValue: facturacion },
        { provide: TracerService, useValue: tracerFalso },
      ],
    }).compile();
    servicio = moduleRef.get(SincronizadorService);
  });

  it('si todo va bien no captura nada', async () => {
    const resultado = await servicio.sincronizar('c-1');

    expect(resultado, 'Con la facturación funcionando, el resultado es { sincronizada: true }.').toEqual({
      sincronizada: true,
    });
    expect(capturados, 'Sin error no hay nada que capturar.').toHaveLength(0);
  });

  it('si la facturación falla, la aplicación sigue y el error queda capturado con etiquetas', async () => {
    fallar = true;

    const resultado = await servicio.sincronizar('c-9');

    expect(resultado, 'Aunque falle, sincronizar() no debe lanzar: devuelve { sincronizada: false }.').toEqual({
      sincronizada: false,
    });
    expect(capturados, 'El error manejado debería capturarse una vez con captureError().').toHaveLength(1);
    expect(capturados[0]?.error.message).toBe('facturación caída');
    expect(capturados[0]?.etiquetas, 'Las etiquetas deberían ser { cuentaId, reintentable: "true" }.').toEqual({
      cuentaId: 'c-9',
      reintentable: 'true',
    });
  });
});
