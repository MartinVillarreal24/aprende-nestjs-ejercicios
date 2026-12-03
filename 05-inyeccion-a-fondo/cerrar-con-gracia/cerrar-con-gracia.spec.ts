import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, ConexionService } from './app.module.js';

describe('cerrar-con-gracia', () => {
  it('la conexión se cierra cuando la aplicación se cierra', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const conexion = app.get(ConexionService);

    expect(conexion.abierta, 'La conexión debería empezar abierta.').toBe(true);

    await app.close();

    expect(
      conexion.abierta,
      'Después de app.close() la conexión debería estar cerrada. Nest llama a los métodos con nombre de hook (onModuleDestroy, ...): ¿cuál le conviene a este servicio?',
    ).toBe(false);
  });
});
