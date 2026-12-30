import { NextResponse } from 'next/server';
import { jsonError, rateLimit, clientKey } from '@/lib/http';
import { retryGeneration } from '@/lib/fulfill';
import { resolveAppBaseUrl } from '@/lib/urls';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!rateLimit(`retry:${clientKey(request)}`, 8, 60_000)) {
    return jsonError('Too many retries. Try again shortly.', 429);
  }
  try {
    const body = (await request.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();
    if (!sessionId) return jsonError('Missing Checkout session.', 400);
    const result = await retryGeneration(sessionId, resolveAppBaseUrl(request));
    return NextResponse.json({
      status: result.order.status,
      orderId: result.order.id,
      canvas: result.order.canvas,
      generationError: result.order.generationError,
      downloads: result.downloads,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Retry failed.';
    return jsonError(message, 400);
  }
}
