import { AiModule, AiOutputError } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { CorreoService } from './correo.service.js';

async function crear(modelo: FakeModel) {
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot({ models: { default: modelo } })],
    providers: [CorreoService],
  }).compile();
  return moduleRef.get(CorreoService);
}

describe('clasificar-correo', () => {
  it('devuelve el objeto que el modelo contesta cuando cumple el esquema', async () => {
    const servicio = await crear(new FakeModel([{ object: { categoria: 'envio', urgente: true } }]));

    const clasificacion = await servicio.clasificar('Mi pedido no llega y lo necesito hoy');

    expect(clasificacion, 'El esquema debería tener `categoria` y `urgente`.').toEqual({
      categoria: 'envio',
      urgente: true,
    });
  });

  it('rechaza una categoría que no está en la lista', async () => {
    const servicio = await crear(new FakeModel([{ object: { categoria: 'queja', urgente: false } }]));

    const error = await servicio.clasificar('Quiero quejarme').catch((e: unknown) => e);

    expect(error, '`categoria` debería ser un enum de \'envio\', \'pago\' y \'otro\'.').toBeInstanceOf(AiOutputError);
  });

  it('rechaza un objeto al que le falta urgente', async () => {
    const servicio = await crear(new FakeModel([{ object: { categoria: 'pago' } }]));

    const error = await servicio.clasificar('Me cobraron dos veces').catch((e: unknown) => e);

    expect(error, '`urgente` debería ser obligatorio.').toBeInstanceOf(AiOutputError);
  });
});
