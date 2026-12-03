import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, EjecutorService } from './app.module.js';

describe('ejecutar-comandos', () => {
  it('ejecuta el método marcado con el nombre pedido', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const ejecutor = app.get(EjecutorService);
    const saludar = ejecutor.ejecutar('saludar');
    const despedir = ejecutor.ejecutar('despedir');
    const otro = ejecutor.ejecutar('interno');
    await app.close();

    expect(saludar, 'ejecutar("saludar") debería devolver "hola".').toBe('hola');
    expect(despedir, 'ejecutar("despedir") debería devolver "adiós".').toBe(
      'adiós',
    );
    expect(
      otro,
      'ejecutar("interno") debería devolver undefined: ese método no tiene @Comando.',
    ).toBeUndefined();
  });
});
