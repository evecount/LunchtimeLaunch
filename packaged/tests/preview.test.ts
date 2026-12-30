import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { getAiCallCount } from '../src/lib/ai';
import { parseIntake } from '../src/lib/intake';
import { buildPreview } from '../src/lib/preview';
import { POST as previewPost } from '../src/app/api/preview/route';
import { sampleIntake, setupTestEnv } from './helpers';

describe('free preview', () => {
  beforeEach(async () => {
    await setupTestEnv();
  });

  it('formats Problem and Customer Segments from intake without AI', async () => {
    const preview = buildPreview(sampleIntake);
    assert.equal(preview.problem, sampleIntake.problem);
    assert.equal(preview.customerSegments, sampleIntake.customerSegments);
    assert.match(preview.summary, /Office workers skip lunch/);
    assert.match(preview.summary, /Downtown office workers/);
    assert.equal(getAiCallCount(), 0);
  });

  it('rejects oversized fields', () => {
    assert.throws(() => parseIntake({ ...sampleIntake, problem: 'x'.repeat(2001) }));
  });

  it('creates a draft order through the preview route and never calls AI', async () => {
    const response = await previewPost(
      new Request('http://127.0.0.1:4310/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'sec-fetch-site': 'same-origin' },
        body: JSON.stringify(sampleIntake),
      }),
    );
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.ok(body.orderId);
    assert.equal(body.preview.problem, sampleIntake.problem);
    assert.equal(getAiCallCount(), 0);
  });
});
