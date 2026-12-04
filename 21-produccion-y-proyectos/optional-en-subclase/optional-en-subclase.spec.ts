import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, Opciones, RegistroDeAuditoria } from './opciones.js';

describe('optional-en-subclase', () => {
  it('la aplicación arranca aunque nadie proporcione Opciones', async () => {
    let moduleRef;
    try {
      moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    } catch (error) {
      expect.fail(`La aplicación no arranca. Nest dice: ${String((error as Error).message).split('\n')[0]}`);
    }
    const registro = moduleRef.get(RegistroDeAuditoria);
    expect(registro.opciones, 'Sin proveedor de Opciones, el parámetro opcional debería llegar como undefined.').toBeUndefined();
    expect(registro.formatear('hola')).toBe('hola');
  });

  it('si alguien sí proporciona Opciones, las recibe', async () => {
    const moduleRef = await Test.createTestingModule({ providers: [RegistroDeAuditoria, Opciones] }).compile();
    expect(moduleRef.get(RegistroDeAuditoria).formatear('hola')).toBe('[app] hola');
  });
});
