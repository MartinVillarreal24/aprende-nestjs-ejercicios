import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppModule, NotificadorService, enviados } from './notificador.js';

describe('inyectar-la-clase', () => {
  beforeEach(() => {
    enviados.length = 0;
  });

  it('la aplicación arranca y el aviso llega al correo', async () => {
    let moduleRef;
    try {
      moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    } catch (error) {
      expect.fail(`La aplicación no arranca. Nest dice: ${String((error as Error).message).split('\n')[0]}`);
    }
    moduleRef.get(NotificadorService).avisar('ana@ejemplo.com');
    expect(enviados, 'Después de avisar("ana@ejemplo.com") el correo falso debería haber recibido ese destino.').toEqual(['ana@ejemplo.com']);
  });

  it('el módulo registra la dependencia con un token, no con la clase concreta', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const proveedores = Reflect.getMetadata('providers', AppModule) as unknown[];
    const esToken = (p: unknown) => {
      const token = typeof p === 'object' && p !== null && 'provide' in p ? (p as { provide: unknown }).provide : undefined;
      return typeof token === 'symbol' || typeof token === 'string';
    };
    expect(
      proveedores.some(esToken),
      'Registra CorreoFalso con un proveedor { provide: TOKEN, useClass: CorreoFalso } donde TOKEN es un Symbol (o un texto), no una clase.',
    ).toBe(true);
    expect(moduleRef.get(NotificadorService)).toBeDefined();
  });
});
