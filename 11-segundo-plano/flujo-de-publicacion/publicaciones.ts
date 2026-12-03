import { InjectFlowProducer } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { FlowProducer } from 'bullmq';

@Injectable()
export class PublicacionesService {
  constructor(@InjectFlowProducer('publicacion') private readonly flujo: FlowProducer) {}

  // Un flujo es un árbol de trabajos: el padre solo se ejecuta cuando TODOS
  // sus hijos han terminado.
  //
  // TODO: crea con this.flujo.add(...) este árbol y devuelve el id del padre:
  //   padre:  name 'publicar',  queueName 'publicaciones', data { titulo }
  //   hijo 1: name 'redactar',  queueName 'pasos',         data { paso: 1 }
  //   hijo 2: name 'revisar',   queueName 'pasos',         data { paso: 2 }
  async publicar(titulo: string): Promise<string | undefined> {
    return undefined;
  }
}
