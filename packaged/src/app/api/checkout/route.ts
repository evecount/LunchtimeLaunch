import { NextResponse } from 'next/server';
import { getOrder, updateOrder } from '@/lib/db';
import { clientKey, jsonError, rateLimit, sameOriginOk } from '@/lib/http';
import { getStripeGateway } from '@/lib/stripe';
import { claimCookieHeader, signClaimToken } from '@/lib/tokens';
import { checkoutReturnUrls, resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError('Forbidden.', 403);
  if (!rateLimit(`checkout:${clientKey(request)}`, 10, 60_000)) {
    return jsonError('Too many checkout attempts. Try again shortly.', 429);
  }

  try {
    const body = (await request.json()) as { orderId?: string };
    const orderId = body.orderId?.trim();
    if (!orderId) return jsonError('Missing order.', 400);

    const order = await getOrder(orderId);
    if (!order) return jsonError('Order not found.', 404);
    if (order.status === 'refunded') return jsonError('This purchase was refunded.', 409);
    if (order.status === 'ready') {
      return jsonError('This canvas is already paid and generated.', 409);
    }

    const baseUrl = resolveAppBaseUrl(request);
    const { successUrl, cancelUrl } = checkoutReturnUrls(baseUrl, order.id);
    const session = await getStripeGateway().createCheckoutSession({
      orderId: order.id,
      successUrl,
      cancelUrl,
      customerEmail: order.email || undefined,
    });
    if (!session.url) return jsonError('Stripe did not return a Checkout URL.', 502);

    await updateOrder(order.id, {
      status: order.status === 'draft' ? 'checkout' : order.status,
      stripeSessionId: session.id,
    });

    const response = NextResponse.json({ url: session.url });
    const secure = resolveAppBaseUrl(request).startsWith('https://');
    response.headers.append('Set-Cookie', claimCookieHeader(await signClaimToken(order.id), secure));
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed.';
    if (message.includes('STRIPE_SECRET_KEY')) {
      return jsonError('Checkout is not configured yet. Please try again later.', 503);
    }
    return jsonError(message, 400);
  }
}
