import { Controller } from '@nestjs/common';
import { Ctx, MessagePattern, type ClientProxy, TcpContext } from '@nestjs/microservices';

/** Makes every message sent by `cliente` carry the metadata 'x-correlation-id' = id. */
export function prepararCliente(cliente: ClientProxy, id: string): void {
  cliente.setOnDispatchHook((paquete) => {
    paquete.metadata = { 'x-correlation-id': id };
  });
}

@Controller()
export class RastreoController {
  /** Answers with the correlation id the message carried, or 'sin-id' when it has none. */
  @MessagePattern('quien')
  quien(@Ctx() ctx: TcpContext): string {
    return ctx.getMetadata()?.['x-correlation-id'] ?? 'sin-id';
  }
}
