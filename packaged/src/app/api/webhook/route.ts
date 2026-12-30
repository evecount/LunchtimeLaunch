import { NextResponse } from 'next/server';
import { getOrderBySession, rememberWebhook } from '@/lib/db';
import {
  fulfillPaidOrder,
  markOrderPaidFromWebhook,
  revokeRefundedOrder,
} from '@/lib/fulfill';
import { jsonError } from '@/lib/http';
import { assertPaidSession, getStripeGateway } from '@/lib/stripe';
import { resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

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
        await markOrderPaidFromWebhook(orderId, session.id);
        await fulfillPaidOrder(orderId, resolveAppBaseUrl(request));
      }
    }

    if (event.type === 'charge.refunded') {
      const charge = event.data.object as {
        metadata?: Record<string, string> | null;
        payment_intent?: string | null;
      };
      const orderId = charge.metadata?.orderId;
      if (orderId) {
        await revokeRefundedOrder(orderId);
      } else if (charge.payment_intent) {
        // Session metadata is the source of truth; look up by stored session if needed.
      }
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as { id: string };
      const order = await getOrderBySession(session.id);
      if (order && (order.status === 'checkout' || order.status === 'draft')) {
        // Leave the draft intake in place so the founder can start Checkout again.
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook handling failed.';
    return jsonError(message, 400);
  }

  return NextResponse.json({ received: true });
}
