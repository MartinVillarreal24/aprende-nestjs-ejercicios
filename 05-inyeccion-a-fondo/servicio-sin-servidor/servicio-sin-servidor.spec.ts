import { describe, expect, it } from 'vitest';
import { ejecutar } from './app.module.js';

describe('servicio-sin-servidor', () => {
  it('usa el servicio sin abrir ningún servidor', async () => {
    let resultado: string;
    try {
      resultado = await ejecutar();
    } catch (error) {
      expect.fail(
        `ejecutar() falló: ${String(error).split('\n')[0]}. Crea el contexto con NestFactory.createApplicationContext.`,
      );
    }

    expect(resultado, 'ejecutar() debería devolver "Hola, terminal".').toBe(
      'Hola, terminal',
    );
  });
});
