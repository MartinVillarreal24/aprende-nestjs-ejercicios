import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface Checkout {
  paymentId: string;
  checkoutUrl: string;
}

// What the rest of the app knows about a payment provider. A real one
// (Stripe, Mercado Pago...) implements the same method with its API client.
export abstract class PaymentProvider {
  abstract createCheckout(amountCents: number, description: string): Promise<Checkout>;
}

// A stand-in that talks to nobody: it hands out ids and a made-up URL.
@Injectable()
export class FakePaymentProvider extends PaymentProvider {
  async createCheckout(amountCents: number): Promise<Checkout> {
    const paymentId = `pay_${randomUUID()}`;
    return { paymentId, checkoutUrl: `https://pagos.invalid/checkout/${paymentId}?amount=${amountCents}` };
  }
}
