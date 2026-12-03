import { InjectFlowProducer } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { FlowProducer } from 'bullmq';

@Injectable()
export class PublicacionesService {
  constructor(@InjectFlowProducer('publicacion') private readonly flujo: FlowProducer) {}

  // Un flujo es un árbol de trabajos: el padre solo se ejecuta cuando TODOS
  // sus hijos han terminado.
  async publicar(titulo: string): Promise<string | undefined> {
    const arbol = await this.flujo.add({
      name: 'publicar',
      queueName: 'publicaciones',
      data: { titulo },
      children: [
        { name: 'redactar', queueName: 'pasos', data: { paso: 1 } },
        { name: 'revisar', queueName: 'pasos', data: { paso: 2 } },
      ],
    });
    return arbol.job.id;
  }
}
