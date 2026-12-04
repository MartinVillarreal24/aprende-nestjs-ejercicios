import { Module } from '@nestjs/common';
import { WebhooksModule } from '@nestjs/webhooks';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './db/database.js';
import { PaymentsModule } from './payments/payments.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    WebhooksModule.forRoot({
      outgoing: false,
      // dedupe is off: our own table decides, inside the same transaction as the change.
      receivers: { payments: { scheme: 'standard', secret: process.env.PAYMENTS_WEBHOOK_SECRET!, dedupe: false } },
    }),
    PaymentsModule,
  ],
})
export class AppModule {}
