import { RmqContext } from '@nestjs/microservices';
import { describe, expect, it, vi } from 'vitest';
import { CorreosController, type Enviador } from './correos.js';

// No broker here: the handler receives a RmqContext, which can be built by hand with a fake channel.
function preparar(enviar: (destino: string) => Promise<void>) {
  const canal = { ack: vi.fn(), nack: vi.fn() };
  const mensaje = { content: Buffer.from('"ana@correo.dev"'), fields: {}, properties: {} };
  const contexto = new RmqContext([mensaje, canal, 'correo.enviar']);
  const controlador = new CorreosController({ enviar } as Enviador);
  return { canal, mensaje, contexto, controlador };
}

describe('micro-rmq-ack', () => {
  it('confirma el mensaje cuando el correo salió', async () => {
    const { canal, mensaje, contexto, controlador } = preparar(async () => {});
    await controlador.enviar('ana@correo.dev', contexto);
    expect(canal.ack, 'Si el correo salió, debes llamar a canal.ack con el mensaje original.').toHaveBeenCalledExactlyOnceWith(mensaje);
    expect(canal.nack, 'Si todo fue bien no se rechaza nada.').not.toHaveBeenCalled();
  });

  it('no confirma antes de que termine el envío', async () => {
    let terminar!: () => void;
    const { canal, contexto, controlador } = preparar(() => new Promise<void>((resolve) => (terminar = resolve)));
    const pendiente = controlador.enviar('ana@correo.dev', contexto);
    await Promise.resolve();
    expect(canal.ack, 'No confirmes mientras el envío siga en curso.').not.toHaveBeenCalled();
    terminar();
    await pendiente;
    expect(canal.ack).toHaveBeenCalledTimes(1);
  });

  it('rechaza sin reencolar cuando el envío falla, sin lanzar el error', async () => {
    const { canal, mensaje, contexto, controlador } = preparar(async () => {
      throw new Error('servidor de correo caído');
    });
    await expect(controlador.enviar('ana@correo.dev', contexto), 'El manejador no debe relanzar el error: ya rechazaste el mensaje.').resolves.toBeUndefined();
    expect(canal.nack, 'Si falla, rechaza con canal.nack(mensaje, false, false): sin reencolar.').toHaveBeenCalledExactlyOnceWith(mensaje, false, false);
    expect(canal.ack, 'Un mensaje rechazado no se confirma.').not.toHaveBeenCalled();
  });
});
