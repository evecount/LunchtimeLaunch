import { NextResponse } from 'next/server';
import { insertOrder } from '@/lib/db';
import { clientKey, jsonError, rateLimit, sameOriginOk } from '@/lib/http';
import { parseIntake } from '@/lib/intake';
import { buildPreview } from '@/lib/preview';
import { resolveAppBaseUrl } from '@/lib/urls';
import { claimCookieHeader, randomId, signClaimToken } from '@/lib/tokens';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError('Forbidden.', 403);
  if (!rateLimit(`preview:${clientKey(request)}`, 20, 60_000)) {
    return jsonError('Too many preview requests. Try again shortly.', 429);
  }

  try {
    const body = await request.json();
    const intake = parseIntake(body);
    const preview = buildPreview(intake);
    const order = await insertOrder({
      id: randomId('ord'),
      intake,
      preview,
    });
    const response = NextResponse.json({
      orderId: order.id,
      preview,
    });
    const secure = resolveAppBaseUrl(request).startsWith('https://');
    response.headers.append('Set-Cookie', claimCookieHeader(await signClaimToken(order.id), secure));
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not build the preview.';
    return jsonError(message, 400);
  }
}
