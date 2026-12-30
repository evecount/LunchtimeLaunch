import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sameOriginOk } from '../src/lib/http';

describe('same-origin gating', () => {
  it('allows same-origin browser requests', () => {
    const request = new Request('http://127.0.0.1:4310/api/preview', {
      headers: { 'sec-fetch-site': 'same-origin' },
    });
    assert.equal(sameOriginOk(request), true);
  });

  it('refuses cross-site requests', () => {
    const request = new Request('http://127.0.0.1:4310/api/preview', {
      headers: { 'sec-fetch-site': 'cross-site' },
    });
    assert.equal(sameOriginOk(request), false);
  });

  it('refuses requests with neither Sec-Fetch-Site nor Origin', () => {
    const request = new Request('http://127.0.0.1:4310/api/preview');
    assert.equal(sameOriginOk(request), false);
  });
});
