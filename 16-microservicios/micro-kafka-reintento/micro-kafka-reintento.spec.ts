import { KafkaRetriableException, RpcException } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { CobrosController, type Pasarela, PasarelaCaida, TarjetaRechazada } from './cobros.js';

const con = (cobrar: (importe: number) => Promise<string>) => new CobrosController({ cobrar } as Pasarela);

describe('micro-kafka-reintento', () => {
  it('devuelve el resultado del cobro cuando todo va bien', async () => {
    expect(await con(async (importe) => `ok-${importe}`).cobrar(30)).toBe('ok-30');
  });

  it('una pasarela caída es un error reintentable', async () => {
    const controlador = con(async () => {
      throw new PasarelaCaida('sin conexión');
    });
    const error = await controlador.cobrar(30).catch((e) => e);
    expect(error, 'La caída de la pasarela es temporal: lanza KafkaRetriableException para que Kafka vuelva a entregar el mensaje.').toBeInstanceOf(KafkaRetriableException);
  });

  it('una tarjeta rechazada es una respuesta de negocio, no un reintento', async () => {
    const controlador = con(async () => {
      throw new TarjetaRechazada('fondos insuficientes');
    });
    const error = await controlador.cobrar(30).catch((e) => e);
    expect(error, 'Una tarjeta rechazada no se arregla reintentando: lanza una RpcException.').toBeInstanceOf(RpcException);
    expect(error, 'No debe ser reintentable.').not.toBeInstanceOf(KafkaRetriableException);
    expect((error as RpcException).getError()).toEqual({ codigo: 'TARJETA_RECHAZADA' });
  });

  it('cualquier otro error pasa sin cambios', async () => {
    const original = new Error('bug');
    const error = await con(async () => {
      throw original;
    }).cobrar(30).catch((e) => e);
    expect(error, 'Los errores que no conoces deben llegar tal cual.').toBe(original);
  });
});
