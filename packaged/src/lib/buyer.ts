import { getOrder } from './db';
import { readCookie } from './http';
import { getStripeGateway } from './stripe';
import { CLAIM_COOKIE, verifyClaimToken } from './tokens';

export async function requireBuyerOrder(request: Request, sessionId: string) {
  const claim = readCookie(request, CLAIM_COOKIE);
  const claimedOrderId = claim ? await verifyClaimToken(claim) : null;
  if (!claimedOrderId) {
    throw Object.assign(new Error('Open this page in the same browser you used to pay.'), {
      status: 403,
    });
  }

  const session = await getStripeGateway().retrieveCheckoutSession(sessionId);
  if (session.metadata?.orderId !== claimedOrderId) {
    throw Object.assign(new Error('This Checkout session does not belong to this browser.'), {
      status: 403,
    });
  }

  const order = await getOrder(claimedOrderId);
  if (!order) {
    throw Object.assign(new Error('Order not found.'), { status: 404 });
  }
  return { order, session };
}
