import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { getAiCallCount } from '../src/lib/ai';
import { getOrder, insertOrder } from '../src/lib/db';
import { buildPreview } from '../src/lib/preview';
import { POST as webhookPost } from '../src/app/api/webhook/route';
import { sampleIntake, setupTestEnv, stubAi, stubStripe } from './helpers';

describe('stripe webhooks', () => {
  beforeEach(async () => {
    await setupTestEnv();
  });

  it('returns 503 when the webhook secret is unset so success-page delivery still works independently', async () => {
    const response = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        body: '{}',
      }),
    );
    assert.equal(response.status, 503);
  });

  it('rejects an invalid signature', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    stubStripe({ id: 'cs_wh', metadata: { orderId: 'ord_wh' } });
    const response = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'invalid' },
        body: JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' }),
      }),
    );
    assert.equal(response.status, 400);
    assert.equal(getAiCallCount(), 0);
  });

  it('fulfills a paid checkout webhook once and ignores duplicates', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    const order = await insertOrder({
      id: 'ord_wh',
      intake: sampleIntake,
      preview: buildPreview(sampleIntake),
    });
    stubAi();
    stubStripe({
      id: 'cs_wh',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });

    const payload = JSON.stringify({
      id: 'evt_paid_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_wh',
          payment_status: 'paid',
          amount_total: 900,
          currency: 'usd',
          metadata: { orderId: order.id },
        },
      },
    });

    const first = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid', host: '127.0.0.1:4310' },
        body: payload,
      }),
    );
    assert.equal(first.status, 200);
    const ready = await getOrder(order.id);
    assert.equal(ready?.status, 'ready');
    assert.equal(getAiCallCount(), 1);

    const second = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid', host: '127.0.0.1:4310' },
        body: payload,
      }),
    );
    assert.equal(second.status, 200);
    const duplicate = await second.json();
    assert.equal(duplicate.duplicate, true);
    assert.equal(getAiCallCount(), 1);
  });

  it('revokes a refunded order from a signed webhook', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    const order = await insertOrder({
      id: 'ord_wh_refund',
      intake: sampleIntake,
      preview: buildPreview(sampleIntake),
    });
    stubAi();
    stubStripe({
      id: 'cs_wh_refund',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid', host: '127.0.0.1:4310' },
        body: JSON.stringify({
          id: 'evt_paid_refund',
          type: 'checkout.session.completed',
          data: {
            object: {
              id: 'cs_wh_refund',
              payment_status: 'paid',
              amount_total: 900,
              currency: 'usd',
              metadata: { orderId: order.id },
            },
          },
        }),
      }),
    );

    const refund = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid' },
        body: JSON.stringify({
          id: 'evt_refund_1',
          type: 'charge.refunded',
          data: { object: { metadata: { orderId: order.id } } },
        }),
      }),
    );
    assert.equal(refund.status, 200);
    const revoked = await getOrder(order.id);
    assert.equal(revoked?.status, 'refunded');
  });

  it('revokes a refund when charge metadata is missing but the payment intent is stored', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    const order = await insertOrder({
      id: 'ord_wh_pi',
      intake: sampleIntake,
      preview: buildPreview(sampleIntake),
    });
    stubAi();
    stubStripe({
      id: 'cs_wh_pi',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid', host: '127.0.0.1:4310' },
        body: JSON.stringify({
          id: 'evt_paid_pi',
          type: 'checkout.session.completed',
          data: {
            object: {
              id: 'cs_wh_pi',
              payment_status: 'paid',
              amount_total: 900,
              currency: 'usd',
              metadata: { orderId: order.id },
              payment_intent: 'pi_wh_1',
            },
          },
        }),
      }),
    );

    const refund = await webhookPost(
      new Request('http://127.0.0.1:4310/api/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': 'valid' },
        body: JSON.stringify({
          id: 'evt_refund_pi',
          type: 'charge.refunded',
          data: { object: { payment_intent: 'pi_wh_1' } },
        }),
      }),
    );
    assert.equal(refund.status, 200);
    const revoked = await getOrder(order.id);
    assert.equal(revoked?.status, 'refunded');
  });
});
