import { Controller } from '@nestjs/common';
import { Ctx, MessagePattern, type ClientProxy, TcpContext } from '@nestjs/microservices';

/** Makes every message sent by `cliente` carry the metadata 'x-correlation-id' = id. */
export function prepararCliente(cliente: ClientProxy, id: string): void {
  // TODO: register a dispatch hook that sets packet.metadata.
}

@Controller()
export class RastreoController {
  /** Answers with the correlation id the message carried, or 'sin-id' when it has none. */
  @MessagePattern('quien')
  quien(@Ctx() ctx: TcpContext): string {
    // TODO: read the metadata of the message.
    return 'sin-id';
  }
}
