import { NextResponse } from 'next/server';
import { requireBuyerOrder } from '@/lib/buyer';
import { fulfillCheckoutSession } from '@/lib/fulfill';
import { clientKey, jsonError, rateLimit, sameOriginOk } from '@/lib/http';
import { resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError('Forbidden.', 403);
  if (!rateLimit(`fulfill:${clientKey(request)}`, 12, 60_000)) {
    return jsonError('Too many fulfillment requests. Try again shortly.', 429);
  }

  try {
    const body = (await request.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();
    if (!sessionId) return jsonError('Missing Checkout session.', 400);
    await requireBuyerOrder(request, sessionId);
    const result = await fulfillCheckoutSession(sessionId, resolveAppBaseUrl(request));
    return NextResponse.json({
      status: result.order.status,
      canvas: result.order.canvas,
      generationError: result.order.generationError,
      downloads: result.downloads,
    });
  } catch (error) {
    const status = typeof error === 'object' && error && 'status' in error ? Number(error.status) : 400;
    const message = error instanceof Error ? error.message : 'Could not fulfill this order.';
    return jsonError(message, Number.isFinite(status) ? status : 400);
  }
}
