import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it } from 'vitest';
import { envSchema } from './env.schema.js';

describe('esquema-de-entorno', () => {
  afterEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.PORT;
    delete process.env.NODE_ENV;
  });

  it('aplica valores por defecto', () => {
    const env = envSchema.parse({ DATABASE_URL: 'sqlite:./datos.db' });

    expect(env.NODE_ENV, 'NODE_ENV debería valer "development" cuando falta.').toBe('development');
    expect(env.PORT, 'PORT debería valer el número 3000 cuando falta.').toBe(3000);
  });

  it('convierte PORT de texto a número', () => {
    const env = envSchema.parse({ DATABASE_URL: 'x', PORT: '8080' });

    expect(env.PORT, 'PORT="8080" debería convertirse en el número 8080. Piensa en z.coerce.').toBe(8080);
  });

  it('rechaza un PORT fuera de rango', () => {
    const resultado = envSchema.safeParse({ DATABASE_URL: 'x', PORT: '99999' });

    expect(resultado.success, 'PORT="99999" debería rechazarse: el máximo es 65535.').toBe(false);
  });

  it('rechaza un NODE_ENV desconocido', () => {
    const resultado = envSchema.safeParse({ DATABASE_URL: 'x', NODE_ENV: 'staging' });

    expect(resultado.success, 'NODE_ENV="staging" debería rechazarse: solo development, production o test.').toBe(false);
  });

  it('exige DATABASE_URL y no acepta texto vacío', () => {
    expect(envSchema.safeParse({}).success, 'Sin DATABASE_URL la validación debería fallar.').toBe(false);
    expect(envSchema.safeParse({ DATABASE_URL: '' }).success, 'DATABASE_URL vacío debería rechazarse.').toBe(false);
  });

  it('funciona dentro de ConfigModule: ConfigService entrega el valor ya convertido', async () => {
    process.env.DATABASE_URL = 'sqlite:./datos.db';
    process.env.PORT = '4000';

    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ ignoreEnvFile: true, validationSchema: envSchema })],
    }).compile();

    expect(moduleRef.get(ConfigService).get('PORT'), 'ConfigService debería entregar PORT como el número 4000.').toBe(4000);
  });
});
