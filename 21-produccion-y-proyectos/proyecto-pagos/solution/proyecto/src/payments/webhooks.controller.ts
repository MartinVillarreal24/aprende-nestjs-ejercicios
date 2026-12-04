import { Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { IncomingWebhook, VerifyWebhook, WebhookPayload } from '@nestjs/webhooks';
import { WebhooksService, type PaymentEvent } from './webhooks.service.js';

@Public() // no bearer token here: the signature is the credential
@Controller('webhooks')
export class PaymentWebhooksController {
  constructor(private readonly webhooks: WebhooksService) {}

  @Post('payments')
  @HttpCode(200)
  @VerifyWebhook('payments')
  async receive(@WebhookPayload() event: PaymentEvent, @IncomingWebhook() hook: IncomingWebhook<PaymentEvent>) {
    await this.webhooks.handle(hook.id, event);
  }
}
