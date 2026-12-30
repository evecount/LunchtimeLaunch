export function resolveAppBaseUrl(request: Request): string {
  const configured = process.env.APP_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, '');
  }

  const headers = request.headers;
  const forwardedProto = headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = forwardedProto || new URL(request.url).protocol.replace(':', '') || 'http';
  const host =
    headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    headers.get('host')?.trim() ||
    new URL(request.url).host;

  if (!host) {
    throw new Error('Unable to determine the application host.');
  }

  return `${proto}://${host}`;
}

export function checkoutReturnUrls(baseUrl: string, orderId: string) {
  return {
    successUrl: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${baseUrl}/cancel?orderId=${encodeURIComponent(orderId)}`,
  };
}
