import { MqttContext } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { LecturasController } from './lecturas.js';

// No broker here: the context of an MQTT message is [topic, packet], and can be built by hand.
describe('micro-mqtt-contexto', () => {
  it('saca la sala y la magnitud del tema, y el qos del paquete', () => {
    const controlador = new LecturasController();
    controlador.recibir(21, new MqttContext(['sensores/cocina/temperatura', { qos: 1, retain: false }]));
    expect(controlador.lecturas, 'Debería guardarse { sala, magnitud, valor, qos }.').toEqual([
      { sala: 'cocina', magnitud: 'temperatura', valor: 21, qos: 1 },
    ]);
  });

  it('cada mensaje se guarda con su propio tema', () => {
    const controlador = new LecturasController();
    controlador.recibir(19, new MqttContext(['sensores/sala/temperatura', { qos: 0 }]));
    controlador.recibir(40, new MqttContext(['sensores/sala/humedad', { qos: 2 }]));
    expect(controlador.lecturas.map((l) => `${l.sala}/${l.magnitud}/${l.valor}/${l.qos}`)).toEqual([
      'sala/temperatura/19/0',
      'sala/humedad/40/2',
    ]);
  });
});
