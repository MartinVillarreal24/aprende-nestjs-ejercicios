import { Controller, HttpCode, Module, Post } from '@nestjs/common';
import { OutboxModule } from '@nestjs/outbox';
import { VerifyWebhook, WebhookPayload, WebhooksModule } from '@nestjs/webhooks';

export const SECRETO_NUEVO = `whsec_${Buffer.from('secreto-nuevo-del-banco-abcdefg').toString('base64')}`;
export const SECRETO_VIEJO = `whsec_${Buffer.from('secreto-viejo-del-banco-1234567').toString('base64')}`;
export const SECRETO_REPOS = 'secreto-del-repositorio';

export const recibidos: string[] = [];

@Controller('webhooks')
export class ReceptoresController {
  @Post('pagos')
  @HttpCode(200)
  @VerifyWebhook('pagos')
  pagos(@WebhookPayload() evento: { orderId: string }): void {
    recibidos.push(`pagos:${evento.orderId}`);
  }

  @Post('repos')
  @HttpCode(200)
  @VerifyWebhook('repos')
  repos(@WebhookPayload() evento: { action: string }): void {
    recibidos.push(`repos:${evento.action}`);
  }
}

// Exercise: the bank is rotating its secret. While the rotation lasts, `pagos` webhooks signed with
// SECRETO_NUEVO and with SECRETO_VIEJO must both be accepted. And a second sender, the code
// repository, signs its webhooks the GitHub way with SECRETO_REPOS: register it as the receiver `repos`.
@Module({
  imports: [
    OutboxModule.forRoot({ relay: { enabled: false } }),
    WebhooksModule.forRoot({
      outgoing: false,
      receivers: {
        pagos: { scheme: 'standard', secret: [SECRETO_NUEVO, SECRETO_VIEJO] },
        repos: { scheme: 'github', secret: SECRETO_REPOS },
      },
    }),
  ],
  controllers: [ReceptoresController],
})
export class ReceptoresModule {}
