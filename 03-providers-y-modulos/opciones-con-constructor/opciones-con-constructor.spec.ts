import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { SaludoModule, SaludoService } from './saludo.js';

describe('opciones-con-constructor', () => {
  it('forRoot existe y entrega las opciones al servicio', async () => {
    const forRoot = (SaludoModule as unknown as { forRoot?: (o: unknown) => unknown }).forRoot;
    expect(typeof forRoot, 'SaludoModule debería tener un método estático forRoot (lo genera ConfigurableModuleBuilder).').toBe('function');

    const moduleRef = await Test.createTestingModule({
      imports: [forRoot!.call(SaludoModule, { saludo: 'Hola' }) as never],
    }).compile();

    expect(moduleRef.get(SaludoService).saludar('Ana'), 'saludar("Ana") debería devolver "Hola, Ana".').toBe('Hola, Ana');
  });

  it('forRootAsync también está disponible', async () => {
    const forRootAsync = (SaludoModule as unknown as { forRootAsync?: (o: unknown) => unknown }).forRootAsync;
    expect(typeof forRootAsync, 'SaludoModule debería tener forRootAsync: el constructor lo crea junto a forRoot.').toBe('function');

    const moduleRef = await Test.createTestingModule({
      imports: [forRootAsync!.call(SaludoModule, { useFactory: async () => ({ saludo: 'Buenas' }) }) as never],
    }).compile();

    expect(moduleRef.get(SaludoService).saludar('Luis'), 'saludar("Luis") debería devolver "Buenas, Luis".').toBe('Buenas, Luis');
  });
});
