import { NatsContext } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { SaludosController } from './saludos.js';

// No NATS server here: the context is [subject, headers] and the headers only need a get() method.
const cabeceras = (valores: Record<string, string>) => ({ get: (nombre: string) => valores[nombre] ?? '' });

describe('micro-nats-idioma', () => {
  const controlador = new SaludosController();

  it('saluda en inglés cuando la cabecera x-idioma es en', () => {
    const ctx = new NatsContext(['saludar', cabeceras({ 'x-idioma': 'en' })]);
    expect(controlador.saludar('Ana', ctx), 'Con x-idioma = en debería saludar en inglés.').toBe('hello Ana');
  });

  it('saluda en español con otro valor', () => {
    const ctx = new NatsContext(['saludar', cabeceras({ 'x-idioma': 'fr' })]);
    expect(controlador.saludar('Ana', ctx), 'Con otro idioma, saluda en español.').toBe('hola Ana');
  });

  it('saluda en español sin cabecera, y también si el mensaje no trae cabeceras', () => {
    expect(controlador.saludar('Ana', new NatsContext(['saludar', cabeceras({})]))).toBe('hola Ana');
    expect(controlador.saludar('Ana', new NatsContext(['saludar', undefined])), 'Los mensajes sin cabeceras llegan con headers undefined: no lances un error.').toBe('hola Ana');
  });
});
