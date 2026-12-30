import { NextResponse } from 'next/server';
import { getOrderByPaymentIntent, getOrderBySession, rememberWebhook } from '@/lib/db';
import {
  fulfillPaidOrder,
  markOrderPaidFromWebhook,
  revokeRefundedOrder,
} from '@/lib/fulfill';
import { jsonError } from '@/lib/http';
import { assertPaidSession, getStripeGateway } from '@/lib/stripe';
import { resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

function paymentIntentId(value: unknown): string | null {
  if (typeof value === 'string' && value) return value;
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'string') {
    return value.id;
  }
  return null;
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return jsonError('Webhook secret is not configured.', 503);
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) return jsonError('Missing Stripe signature.', 400);

  const payload = await request.text();
  let event;
  try {
    event = getStripeGateway().constructEvent(payload, signature, secret);
  } catch {
    return jsonError('Invalid Stripe signature.', 400);
  }

  const firstTime = await rememberWebhook(event.id);
  if (!firstTime) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object as {
        id: string;
        payment_status?: string | null;
        amount_total?: number | null;
        currency?: string | null;
        metadata?: Record<string, string> | null;
        payment_intent?: unknown;
      };
      const orderId = session.metadata?.orderId;
      if (orderId && session.payment_status === 'paid') {
        assertPaidSession(
          {
            id: session.id,
            payment_status: session.payment_status ?? null,
            amount_total: session.amount_total ?? null,
            currency: session.currency ?? null,
            metadata: session.metadata ?? null,
          },
          orderId,
        );
        await markOrderPaidFromWebhook(orderId, session.id, paymentIntentId(session.payment_intent));
        await fulfillPaidOrder(orderId, resolveAppBaseUrl(request));
      }
    }

    if (event.type === 'charge.refunded') {
      const charge = event.data.object as {
        metadata?: Record<string, string> | null;
        payment_intent?: unknown;
      };
      const intentId = paymentIntentId(charge.payment_intent);
      const orderId =
        charge.metadata?.orderId ||
        (intentId ? (await getOrderByPaymentIntent(intentId))?.id : undefined) ||
        (intentId ? (await getOrderBySession(intentId))?.id : undefined);
      if (orderId) {
        await revokeRefundedOrder(orderId);
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook handling failed.';
    return jsonError(message, 400);
  }

  return NextResponse.json({ received: true });
}
