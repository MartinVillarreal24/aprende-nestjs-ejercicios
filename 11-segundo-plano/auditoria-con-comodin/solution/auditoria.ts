import { Injectable, Module } from '@nestjs/common';
import { EventEmitterModule, OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class AuditoriaOyente {
  registro: string[] = [];

  @OnEvent('pedido.*')
  anotar(datos: { id: number }) {
    this.registro.push(`pedido ${datos.id}`);
  }
}

@Module({
  imports: [EventEmitterModule.forRoot({ wildcard: true })],
  providers: [AuditoriaOyente],
})
export class AuditoriaModule {}
