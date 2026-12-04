import { describe, expect, it } from 'vitest';
import { leerEntorno } from './entorno.js';

const secreto = 'un-secreto-de-al-menos-32-caracteres!!';
const base = { DATABASE_URL: 'file:datos.db', JWT_SECRET: secreto };

describe('configuracion-de-arranque: leerEntorno', () => {
  it('convierte los textos y aplica los valores por defecto', () => {
    expect(
      leerEntorno(base),
      'Sin PORT ni NODE_ENV deberías devolver port 3000 y nodeEnv "development".',
    ).toEqual({ port: 3000, nodeEnv: 'development', databaseUrl: 'file:datos.db', jwtSecret: secreto });
    expect(
      leerEntorno({ ...base, PORT: '8080', NODE_ENV: 'production' }),
      'PORT llega como texto: debe devolverse como número.',
    ).toMatchObject({ port: 8080, nodeEnv: 'production' });
  });

  it('rechaza una variable obligatoria que falta o un secreto corto', () => {
    expect(() => leerEntorno({ JWT_SECRET: secreto }), 'Sin DATABASE_URL debería lanzar un error.').toThrow('DATABASE_URL');
    expect(() => leerEntorno({ ...base, JWT_SECRET: 'corto' }), 'Un JWT_SECRET de menos de 32 caracteres debería lanzar un error.').toThrow('JWT_SECRET');
  });

  it('rechaza un puerto fuera de rango o un NODE_ENV desconocido', () => {
    expect(() => leerEntorno({ ...base, PORT: 'abc' })).toThrow('PORT');
    expect(() => leerEntorno({ ...base, PORT: '70000' })).toThrow('PORT');
    expect(() => leerEntorno({ ...base, NODE_ENV: 'staging' })).toThrow('NODE_ENV');
  });

  it('nombra todas las variables incorrectas en un solo error', () => {
    expect(
      () => leerEntorno({ PORT: '0' }),
      'El mensaje debería nombrar PORT, DATABASE_URL y JWT_SECRET a la vez, para arreglarlas de una vez.',
    ).toThrow(/PORT.*DATABASE_URL.*JWT_SECRET|DATABASE_URL.*JWT_SECRET.*PORT/s);
  });
});
