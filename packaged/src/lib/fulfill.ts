import { generateLeanCanvas } from './ai';
import {
  claimGeneration,
  getOrder,
  getOrderBySession,
  updateOrder,
} from './db';
import { sendDeliveryEmail } from './email';
import { generateMarkdown } from './markdown';
import { assertPaidSession, getStripeGateway } from './stripe';
import { signDownloadToken } from './tokens';
import type { Order } from './types';

export type FulfillmentResult = {
  order: Order;
  downloads: { pdf: string; markdown: string } | null;
};

async function downloadLinks(order: Order): Promise<{ pdf: string; markdown: string }> {
  const pdf = await signDownloadToken(order.id, 'pdf');
  const markdown = await signDownloadToken(order.id, 'md');
  return {
    pdf: `/api/download?orderId=${encodeURIComponent(order.id)}&format=pdf&token=${encodeURIComponent(pdf)}`,
    markdown: `/api/download?orderId=${encodeURIComponent(order.id)}&format=md&token=${encodeURIComponent(markdown)}`,
  };
}

async function generateForPaidOrder(order: Order, baseUrl?: string): Promise<Order> {
  if (order.status === 'refunded') {
    throw new Error('This purchase was refunded.');
  }
  if (order.status === 'ready' && order.canvas && order.markdown) {
    return order;
  }
  if (order.status !== 'paid' && order.status !== 'failed' && order.status !== 'generating') {
    throw new Error('Payment is required before generation.');
  }

  if (order.status === 'generating') {
    for (let i = 0; i < 20; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      const latest = await getOrder(order.id);
      if (latest?.status === 'ready' && latest.canvas) return latest;
      if (latest?.status === 'failed') return latest;
    }
    return (await getOrder(order.id)) ?? order;
  }

  const claimed = await claimGeneration(order.id);
  if (!claimed) {
    const latest = await getOrder(order.id);
    if (latest?.status === 'ready' && latest.canvas) return latest;
    if (latest) return latest;
    throw new Error('Unable to start generation.');
  }

  try {
    const canvas = await generateLeanCanvas(order.intake);
    const markdown = generateMarkdown(canvas);
    const ready = await updateOrder(order.id, {
      status: 'ready',
      canvas,
      markdown,
      generationError: null,
      deliveredAt: new Date().toISOString(),
    });
    if (baseUrl) {
      await sendDeliveryEmail(ready, baseUrl).catch(() => false);
    }
    return ready;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Generation failed.';
    return updateOrder(order.id, {
      status: 'failed',
      generationError: message,
    });
  }
}

export async function fulfillCheckoutSession(
  sessionId: string,
  baseUrl?: string,
): Promise<FulfillmentResult> {
  const gateway = getStripeGateway();
  const session = await gateway.retrieveCheckoutSession(sessionId);
  const orderId = session.metadata?.orderId;
  if (!orderId) {
    throw new Error('Checkout session is missing order metadata.');
  }

  let order = (await getOrder(orderId)) ?? (await getOrderBySession(sessionId));
  if (!order) {
    throw new Error('Order not found.');
  }

  if (order.status === 'refunded') {
    throw new Error('This purchase was refunded.');
  }

  assertPaidSession(session, order.id);

  if (order.status === 'draft' || order.status === 'checkout' || !order.paidAt) {
    order = await updateOrder(order.id, {
      status: order.canvas ? 'ready' : 'paid',
      stripeSessionId: session.id,
      paymentIntentId: session.payment_intent ?? order.paymentIntentId,
      paidAt: order.paidAt ?? new Date().toISOString(),
    });
  } else if (!order.stripeSessionId || (!order.paymentIntentId && session.payment_intent)) {
    order = await updateOrder(order.id, {
      stripeSessionId: session.id,
      paymentIntentId: session.payment_intent ?? order.paymentIntentId,
    });
  }

  const fulfilled = await generateForPaidOrder(order, baseUrl);
  return {
    order: fulfilled,
    downloads: fulfilled.status === 'ready' ? await downloadLinks(fulfilled) : null,
  };
}

export async function retryGeneration(sessionId: string, baseUrl?: string): Promise<FulfillmentResult> {
  return fulfillCheckoutSession(sessionId, baseUrl);
}

export async function markOrderPaidFromWebhook(
  orderId: string,
  sessionId: string,
  paymentIntentId?: string | null,
): Promise<Order> {
  const order = await getOrder(orderId);
  if (!order) throw new Error('Order not found.');
  if (order.status === 'refunded') return order;
  if (order.status === 'ready' || order.status === 'generating' || order.status === 'failed') {
    return updateOrder(order.id, {
      stripeSessionId: sessionId,
      paymentIntentId: paymentIntentId ?? order.paymentIntentId,
      paidAt: order.paidAt ?? new Date().toISOString(),
    });
  }
  return updateOrder(order.id, {
    status: 'paid',
    stripeSessionId: sessionId,
    paymentIntentId: paymentIntentId ?? order.paymentIntentId,
    paidAt: new Date().toISOString(),
  });
}

export async function revokeRefundedOrder(orderId: string): Promise<Order | null> {
  const order = await getOrder(orderId);
  if (!order) return null;
  return updateOrder(order.id, {
    status: 'refunded',
    canvas: null,
    markdown: null,
    refundedAt: new Date().toISOString(),
  });
}

export async function fulfillPaidOrder(orderId: string, baseUrl?: string): Promise<Order> {
  const order = await getOrder(orderId);
  if (!order) throw new Error('Order not found.');
  if (!order.paidAt && order.status !== 'paid' && order.status !== 'failed' && order.status !== 'ready') {
    throw new Error('Payment is required before generation.');
  }
  return generateForPaidOrder(order, baseUrl);
}
