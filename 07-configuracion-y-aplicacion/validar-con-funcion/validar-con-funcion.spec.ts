import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it } from 'vitest';
import { validate } from './env.validation.js';

describe('validar-con-funcion', () => {
  afterEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.PORT;
  });

  it('devuelve las variables convertidas cuando todo es válido', () => {
    const env = validate({ PORT: '3100', DATABASE_URL: 'sqlite:./datos.db' });

    expect(env.PORT, 'PORT="3100" debería volver como el número 3100.').toBe(3100);
    expect(env.DATABASE_URL, 'DATABASE_URL debería conservarse tal cual.').toBe('sqlite:./datos.db');
  });

  it('lanza un error que nombra la variable inválida', () => {
    expect(
      () => validate({ PORT: '99999', DATABASE_URL: 'x' }),
      'PORT="99999" debería lanzar un error que mencione PORT (el máximo es 65535).',
    ).toThrow(/PORT/);
  });

  it('lanza un error cuando falta DATABASE_URL', () => {
    expect(
      () => validate({ PORT: '3000' }),
      'Sin DATABASE_URL debería lanzar un error que la mencione.',
    ).toThrow(/DATABASE_URL/);
  });

  it('lanza un error cuando DATABASE_URL está vacía', () => {
    expect(
      () => validate({ PORT: '3000', DATABASE_URL: '' }),
      'Con DATABASE_URL vacía debería lanzar un error que la mencione: el texto no puede estar vacío.',
    ).toThrow(/DATABASE_URL/);
  });

  it('ConfigModule detiene el arranque con una configuración inválida', async () => {
    process.env.PORT = 'abc';
    process.env.DATABASE_URL = 'x';

    await expect(
      Test.createTestingModule({
        imports: [ConfigModule.forRoot({ ignoreEnvFile: true, validate })],
      }).compile(),
      'Con PORT="abc" la aplicación no debería arrancar.',
    ).rejects.toThrow(/PORT/);
  });

  it('ConfigModule entrega PORT convertido cuando la configuración es válida', async () => {
    process.env.PORT = '4000';
    process.env.DATABASE_URL = 'x';

    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ ignoreEnvFile: true, validate })],
    }).compile();

    expect(moduleRef.get(ConfigService).get('PORT'), 'ConfigService debería entregar PORT como el número 4000.').toBe(4000);
  });
});
