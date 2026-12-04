import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { FakePaymentProvider, PaymentProvider } from './payment-provider.js';
import { PaymentWebhooksController } from './webhooks.controller.js';
import { WebhooksService } from './webhooks.service.js';

@Module({
  controllers: [OrdersController, PaymentWebhooksController],
  providers: [OrdersService, WebhooksService, { provide: PaymentProvider, useClass: FakePaymentProvider }],
})
export class PaymentsModule {}
