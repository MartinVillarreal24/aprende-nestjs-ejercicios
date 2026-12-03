import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { TarifaModule, TarifaService } from './tarifa.js';
import type { TarifaOpciones } from './tarifa.js';

type Dinamico = {
  register?: (o: unknown) => unknown;
  registerAsync?: (o: unknown) => unknown;
};
const modulo = TarifaModule as unknown as Dinamico;

@Injectable()
class ConfigTarifa {
  crearOpciones(): TarifaOpciones {
    return { porcentaje: 10 };
  }
}

@Injectable()
class Facturas {
  constructor(readonly tarifa: TarifaService) {}
}

@Module({ providers: [Facturas], exports: [Facturas] })
class FacturasModule {}

describe('opciones-asincronas', () => {
  it('el método estático se llama register', async () => {
    expect(typeof modulo.register, 'TarifaModule debería tener register (usa setClassMethodName("register")).').toBe('function');

    const moduleRef = await Test.createTestingModule({
      imports: [modulo.register!.call(TarifaModule, { porcentaje: 20 }) as never],
    }).compile();

    expect(moduleRef.get(TarifaService).aplicar(100), 'Con un 20 %, aplicar(100) debería dar 120.').toBe(120);
  });

  it('registerAsync acepta useClass con un método crearOpciones', async () => {
    expect(typeof modulo.registerAsync, 'TarifaModule debería tener registerAsync.').toBe('function');

    let servicio: TarifaService;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [modulo.registerAsync!.call(TarifaModule, { useClass: ConfigTarifa }) as never],
      }).compile();
      servicio = moduleRef.get(TarifaService);
    } catch (error) {
      expect.fail(
        `Nest no encuentra el método que crea las opciones en ConfigTarifa. Nómbralo con setFactoryMethodName('crearOpciones'). Mensaje: ${String(error).split('\n')[0]}`,
      );
    }

    expect(
      servicio.aplicar(100),
      'Con useClass, Nest debería llamar a crearOpciones() (setFactoryMethodName): con un 10 %, aplicar(100) da 110.',
    ).toBe(110);
  });

  it('isGlobal: true hace el módulo global', async () => {
    let facturas: Facturas;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [modulo.register!.call(TarifaModule, { porcentaje: 5, isGlobal: true }) as never, FacturasModule],
      }).compile();
      facturas = moduleRef.get(Facturas);
    } catch (error) {
      expect.fail(
        `FacturasModule no encuentra TarifaService. Con isGlobal: true el módulo debería ser global (setExtras). Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    expect(facturas.tarifa.aplicar(200), 'Con un 5 %, aplicar(200) debería dar 210.').toBe(210);
  });
});
