import { NextResponse } from 'next/server';
import { jsonError } from '@/lib/http';
import { fulfillCheckoutSession } from '@/lib/fulfill';
import { resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();
    if (!sessionId) return jsonError('Missing Checkout session.', 400);
    const result = await fulfillCheckoutSession(sessionId, resolveAppBaseUrl(request));
    return NextResponse.json({
      status: result.order.status,
      orderId: result.order.id,
      canvas: result.order.canvas,
      preview: result.order.preview,
      generationError: result.order.generationError,
      downloads: result.downloads,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not fulfill this order.';
    return jsonError(message, 400);
  }
}
