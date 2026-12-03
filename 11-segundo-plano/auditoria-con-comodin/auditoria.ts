import { Injectable, Module } from '@nestjs/common';
import { EventEmitterModule, OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class AuditoriaOyente {
  registro: string[] = [];

  // TODO: este método debe recibir TODOS los eventos 'pedido.<algo>'
  // (pedido.creado, pedido.cancelado...) y ninguno más.
  @OnEvent('pedido.creado')
  anotar(datos: { id: number }) {
    this.registro.push(`pedido ${datos.id}`);
  }
}

@Module({
  // TODO: los comodines están desactivados por defecto.
  imports: [EventEmitterModule.forRoot()],
  providers: [AuditoriaOyente],
})
export class AuditoriaModule {}
