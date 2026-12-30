import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { getAiCallCount } from '../src/lib/ai';
import { getOrder, insertOrder, updateOrder } from '../src/lib/db';
import { fulfillCheckoutSession, retryGeneration, revokeRefundedOrder } from '../src/lib/fulfill';
import { generateMarkdown } from '../src/lib/markdown';
import { generatePdf } from '../src/lib/pdf';
import { buildPreview } from '../src/lib/preview';
import { CANVAS_BLOCKS } from '../src/lib/types';
import { POST as fulfillPost } from '../src/app/api/fulfill/route';
import { GET as downloadGet } from '../src/app/api/download/route';
import { sampleIntake, setupTestEnv, stubAi, stubStripe } from './helpers';

async function draftOrder(id = 'ord_paid') {
  return insertOrder({
    id,
    intake: sampleIntake,
    preview: buildPreview(sampleIntake),
  });
}

describe('paid fulfillment', () => {
  beforeEach(async () => {
    await setupTestEnv();
  });

  it('refuses generation when payment is unpaid', async () => {
    const order = await draftOrder();
    stubAi();
    stubStripe({
      id: 'cs_unpaid',
      payment_status: 'unpaid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    await assert.rejects(() => fulfillCheckoutSession('cs_unpaid'), /not complete/);
    assert.equal(getAiCallCount(), 0);
  });

  it('refuses generation when amount or currency is wrong', async () => {
    const order = await draftOrder('ord_amount');
    stubAi();
    stubStripe({
      id: 'cs_amount',
      payment_status: 'paid',
      amount_total: 500,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    await assert.rejects(() => fulfillCheckoutSession('cs_amount'), /US\$9/);
    assert.equal(getAiCallCount(), 0);

    stubStripe({
      id: 'cs_currency',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'eur',
      metadata: { orderId: order.id },
    });
    await assert.rejects(() => fulfillCheckoutSession('cs_currency'), /USD/);
    assert.equal(getAiCallCount(), 0);
  });

  it('generates once after verified payment and stays idempotent', async () => {
    const order = await draftOrder('ord_ok');
    stubAi();
    stubStripe({
      id: 'cs_ok',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });

    const first = await fulfillCheckoutSession('cs_ok');
    assert.equal(first.order.status, 'ready');
    assert.ok(first.downloads?.pdf);
    assert.equal(getAiCallCount(), 1);
    for (const block of CANVAS_BLOCKS) {
      assert.ok(first.order.canvas?.[block.id]);
    }
    assert.equal(first.order.canvas?.nextActions.length, 3);
    assert.match(first.order.markdown ?? '', /Next validation actions/);
    assert.match(first.order.canvas?.costStructure ?? '', /working assumption/i);

    const second = await fulfillCheckoutSession('cs_ok');
    assert.equal(second.order.status, 'ready');
    assert.equal(getAiCallCount(), 1);
  });

  it('lets a paid buyer retry after a generation failure without paying again', async () => {
    const order = await draftOrder('ord_retry');
    stubAi({ failOnce: true });
    stubStripe({
      id: 'cs_retry',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });

    const failed = await fulfillCheckoutSession('cs_retry');
    assert.equal(failed.order.status, 'failed');
    assert.equal(failed.downloads, null);
    assert.equal(getAiCallCount(), 1);

    const retried = await retryGeneration('cs_retry');
    assert.equal(retried.order.status, 'ready');
    assert.ok(retried.downloads?.markdown);
    assert.equal(getAiCallCount(), 2);
  });

  it('revokes downloads after a refund', async () => {
    const order = await draftOrder('ord_refund');
    stubAi();
    stubStripe({
      id: 'cs_refund',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    const fulfilled = await fulfillCheckoutSession('cs_refund');
    await revokeRefundedOrder(order.id);
    const revoked = await getOrder(order.id);
    assert.equal(revoked?.status, 'refunded');
    assert.equal(revoked?.canvas, null);

    const tokenUrl = fulfilled.downloads!.pdf;
    const response = await downloadGet(new Request(`http://127.0.0.1:4310${tokenUrl}`));
    assert.equal(response.status, 403);
  });

  it('serves PDF and Markdown downloads for a ready order', async () => {
    const order = await draftOrder('ord_dl');
    stubAi();
    stubStripe({
      id: 'cs_dl',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    const fulfilled = await fulfillCheckoutSession('cs_dl');
    const pdf = await downloadGet(new Request(`http://127.0.0.1:4310${fulfilled.downloads!.pdf}`));
    assert.equal(pdf.status, 200);
    const pdfBytes = Buffer.from(await pdf.arrayBuffer());
    assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF');

    const md = await downloadGet(new Request(`http://127.0.0.1:4310${fulfilled.downloads!.markdown}`));
    assert.equal(md.status, 200);
    const text = await md.text();
    assert.match(text, /## Problem/);
    assert.match(text, /## Customer Segments/);
  });

  it('does not generate from the fulfill route without a paid session', async () => {
    stubAi();
    const response = await fulfillPost(
      new Request('http://127.0.0.1:4310/api/fulfill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'sec-fetch-site': 'same-origin' },
        body: JSON.stringify({ sessionId: '' }),
      }),
    );
    assert.equal(response.status, 400);
    assert.equal(getAiCallCount(), 0);
  });

  it('refuses fulfill without the buyer claim cookie even if the session id is known', async () => {
    const order = await draftOrder('ord_cookie');
    stubAi();
    stubStripe({
      id: 'cs_cookie',
      payment_status: 'paid',
      amount_total: 900,
      currency: 'usd',
      metadata: { orderId: order.id },
    });
    const response = await fulfillPost(
      new Request('http://127.0.0.1:4310/api/fulfill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'sec-fetch-site': 'same-origin' },
        body: JSON.stringify({ sessionId: 'cs_cookie' }),
      }),
    );
    assert.equal(response.status, 403);
    assert.equal(getAiCallCount(), 0);
  });

  it('builds a one-page PDF and markdown with nine blocks', async () => {
    const canvas = {
      companyName: 'Harbor Lunch',
      problem: 'Slow lunch',
      solution: 'Pickup boxes',
      keyMetrics: "Founder's working assumption to validate: boxes sold",
      uniqueValueProposition: 'Faster lunch',
      unfairAdvantage: 'Lobby cart',
      channels: 'Slack',
      customerSegments: 'Office workers',
      costStructure: "Founder's working assumption to validate: ingredients",
      revenueStreams: "Founder's working assumption to validate: prepaid boxes",
      nextActions: ['Talk to buyers', 'Sell five boxes', 'Measure repeats'] as [string, string, string],
      disclaimer: 'Not market research.',
    };
    const markdown = generateMarkdown(canvas);
    for (const block of CANVAS_BLOCKS) {
      assert.match(markdown, new RegExp(`## ${block.title}`));
    }
    const pdf = await generatePdf(canvas);
    assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  });
});
