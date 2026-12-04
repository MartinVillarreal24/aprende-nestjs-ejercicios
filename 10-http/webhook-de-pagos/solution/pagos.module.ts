import { Controller, HttpCode, Module, Post } from '@nestjs/common';
import { OutboxModule } from '@nestjs/outbox';
import { VerifyWebhook, WebhookPayload, WebhooksModule } from '@nestjs/webhooks';

// The secret the payment provider gave us (Standard Webhooks format: `whsec_` + base64).
export const SECRETO = `whsec_${Buffer.from('secreto-del-banco-de-prueba-1234').toString('base64')}`;

export const pagosRecibidos: string[] = [];

// Exercise: receive the provider's signed webhooks at `POST /webhooks/pagos`.
// - Register a receiver called `pagos` that uses the `standard` scheme with SECRETO. This app only
//   receives webhooks (no outgoing ones). Webhook ids are deduplicated through the outbox inbox, so
//   the outbox module must be registered too, without its relay.
// - Verify the signature on the route, answer 200, and read the payload with @WebhookPayload().
// - The handler records `orderId` in `pagosRecibidos`.
// A bad signature, an old timestamp or a repeated webhook id must NOT run the handler again.
@Controller('webhooks')
export class PagosWebhookController {
  @Post('pagos')
  @HttpCode(200)
  @VerifyWebhook('pagos')
  recibir(@WebhookPayload() evento: { orderId: string }): void {
    pagosRecibidos.push(evento.orderId);
  }
}

@Module({
  imports: [
    OutboxModule.forRoot({ relay: { enabled: false } }),
    WebhooksModule.forRoot({
      outgoing: false,
      receivers: { pagos: { scheme: 'standard', secret: SECRETO } },
    }),
  ],
  controllers: [PagosWebhookController],
})
export class PagosModule {}
