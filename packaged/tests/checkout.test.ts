import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { getAiCallCount } from '../src/lib/ai';
import { insertOrder } from '../src/lib/db';
import { buildPreview } from '../src/lib/preview';
import { POST as checkoutPost } from '../src/app/api/checkout/route';
import { checkoutReturnUrls, resolveAppBaseUrl } from '../src/lib/urls';
import { sampleIntake, setupTestEnv, stubStripe } from './helpers';

describe('checkout', () => {
  beforeEach(async () => {
    await setupTestEnv();
  });

  it('derives success and cancel URLs from forwarded proto and host', () => {
    const request = new Request('http://internal/api/checkout', {
      headers: {
        host: 'lunch.example',
        'x-forwarded-proto': 'https',
      },
    });
    assert.equal(resolveAppBaseUrl(request), 'https://lunch.example');
    const urls = checkoutReturnUrls('https://lunch.example', 'ord_123');
    assert.equal(urls.successUrl, 'https://lunch.example/success?session_id={CHECKOUT_SESSION_ID}');
    assert.equal(urls.cancelUrl, 'https://lunch.example/cancel?orderId=ord_123');
  });

  it('creates a payment Checkout Session with server-side price and order metadata only', async () => {
    const order = await insertOrder({
      id: 'ord_checkout',
      intake: sampleIntake,
      preview: buildPreview(sampleIntake),
    });
    const stripe = stubStripe({ id: 'cs_test_1', metadata: { orderId: order.id } });

    const response = await checkoutPost(
      new Request('http://127.0.0.1:4310/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          host: '127.0.0.1:4310',
          'sec-fetch-site': 'same-origin',
        },
        body: JSON.stringify({ orderId: order.id }),
      }),
    );
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.url, 'https://checkout.stripe.test/pay');
    assert.match(response.headers.get('set-cookie') ?? '', /ll_claim=/);
    assert.equal(stripe.created.length, 1);
    assert.equal(stripe.created[0].orderId, order.id);
    assert.match(String(stripe.created[0].successUrl), /\/success\?session_id=\{CHECKOUT_SESSION_ID\}/);
    assert.equal(getAiCallCount(), 0);
  });
});
