import Stripe from 'stripe';
import { DEFAULT_PRICE_ID, PRICE_CENTS, PRICE_CURRENCY } from './limits';
import { checkoutReturnUrls } from './urls';
import { integrationIdentifier } from './tokens';

export type CheckoutSessionLike = {
  id: string;
  payment_status: string | null;
  amount_total: number | null;
  currency: string | null;
  metadata: Record<string, string> | null;
  payment_intent?: string | null;
  customer_details?: { email?: string | null } | null;
};

export type StripeGateway = {
  createCheckoutSession: (input: {
    orderId: string;
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
  }) => Promise<{ id: string; url: string | null }>;
  retrieveCheckoutSession: (sessionId: string) => Promise<CheckoutSessionLike>;
  constructEvent: (payload: string, signature: string, secret: string) => Stripe.Event;
};

let injected: StripeGateway | null = null;

export function setStripeGatewayForTests(gateway: StripeGateway | null): void {
  injected = gateway;
}

export function getPriceId(): string {
  return process.env.STRIPE_PRICE_ID?.trim() || DEFAULT_PRICE_ID;
}

function liveClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not set.');
  }
  return new Stripe(key, { apiVersion: '2026-12-16.endive' as Stripe.LatestApiVersion });
}

export function getStripeGateway(): StripeGateway {
  if (injected) return injected;
  return {
    async createCheckoutSession({ orderId, successUrl, cancelUrl, customerEmail }) {
      const stripe = liveClient();
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [{ price: getPriceId(), quantity: 1 }],
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: { orderId },
        payment_intent_data: { metadata: { orderId } },
        client_reference_id: orderId,
        customer_email: customerEmail || undefined,
        integration_identifier: integrationIdentifier(),
      });
      return { id: session.id, url: session.url };
    },
    async retrieveCheckoutSession(sessionId: string) {
      const stripe = liveClient();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      return {
        id: session.id,
        payment_status: session.payment_status,
        amount_total: session.amount_total,
        currency: session.currency,
        metadata: (session.metadata ?? null) as Record<string, string> | null,
        payment_intent:
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
        customer_details: session.customer_details,
      };
    },
    constructEvent(payload, signature, secret) {
      return liveClient().webhooks.constructEvent(payload, signature, secret);
    },
  };
}

export function assertPaidSession(session: CheckoutSessionLike, orderId: string): void {
  if (session.payment_status !== 'paid') {
    throw new Error('Payment is not complete.');
  }
  if (session.amount_total !== PRICE_CENTS) {
    throw new Error('Payment amount does not match US$9.');
  }
  if ((session.currency ?? '').toLowerCase() !== PRICE_CURRENCY) {
    throw new Error('Payment currency must be USD.');
  }
  if (session.metadata?.orderId !== orderId) {
    throw new Error('Checkout session does not match this order.');
  }
}

export { checkoutReturnUrls };
