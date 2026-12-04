import { AiModelError, AiModule } from '@nestjs/ai';
import { FakeModel, providerError } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CorreoService } from './correo.service.js';

async function crear(modelo: FakeModel) {
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot({ models: { default: modelo }, defaults: { retry: false } })],
    providers: [CorreoService],
  }).compile();
  return moduleRef.get(CorreoService);
}

describe('salida-invalida', () => {
  it('con una respuesta válida devuelve el objeto del modelo', async () => {
    const servicio = await crear(new FakeModel([{ object: { categoria: 'pago', urgente: true } }]));

    expect(await servicio.clasificar('Me cobraron dos veces')).toEqual({ categoria: 'pago', urgente: true });
  });

  it('con un objeto que no cumple el esquema devuelve la clasificación por defecto', async () => {
    const servicio = await crear(new FakeModel([{ object: { categoria: 'queja' } }]));

    const resultado = await servicio.clasificar('Hola').catch((e: Error) => `falló: ${e.name}`);

    expect(resultado, 'Atrapa AiOutputError y devuelve { categoria: \'otro\', urgente: false }.').toEqual({
      categoria: 'otro',
      urgente: false,
    });
  });

  it('con texto que ni siquiera es JSON también devuelve la clasificación por defecto', async () => {
    const servicio = await crear(new FakeModel(['esto no es JSON']));

    const resultado = await servicio.clasificar('Hola').catch((e: Error) => `falló: ${e.name}`);

    expect(resultado).toEqual({ categoria: 'otro', urgente: false });
  });

  it('los demás errores se siguen propagando', async () => {
    const servicio = await crear(new FakeModel([providerError(500)]));

    const error = await servicio.clasificar('Hola').catch((e: unknown) => e);

    expect(error, 'Solo AiOutputError se traduce; un AiModelError debe seguir saliendo.').toBeInstanceOf(AiModelError);
  });
});
