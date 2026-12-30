import assert from 'node:assert/strict';
import { describe, it, beforeEach, afterEach } from 'node:test';
import {
  createHttpAiClient,
  resolveAiConfig,
  setFetchForTests,
} from '../src/lib/ai';
import { setupTestEnv } from './helpers';

describe('AI adapter config', () => {
  beforeEach(async () => {
    await setupTestEnv();
    setFetchForTests(null);
  });

  afterEach(() => {
    setFetchForTests(null);
  });

  it('prefers GEMINI_API_KEY and defaults to gemini-2.5-flash', () => {
    process.env.GEMINI_API_KEY = 'gemini-test-key';
    process.env.AI_API_KEY = 'fallback-test-key';
    const config = resolveAiConfig();
    assert.equal(config.provider, 'gemini');
    assert.equal(config.apiKey, 'gemini-test-key');
    assert.equal(config.model, 'gemini-2.5-flash');
    assert.equal(config.baseUrl, 'https://generativelanguage.googleapis.com/v1beta/openai');
  });

  it('falls back to AI_API_KEY when GEMINI_API_KEY is unset', () => {
    process.env.AI_API_KEY = 'fallback-test-key';
    const config = resolveAiConfig();
    assert.equal(config.provider, 'openai-compatible');
    assert.equal(config.apiKey, 'fallback-test-key');
    assert.equal(config.model, 'gpt-4o-mini');
    assert.equal(config.baseUrl, 'https://api.openai.com/v1');
  });

  it('throws when neither Gemini nor fallback key is set', () => {
    assert.throws(() => resolveAiConfig(), /GEMINI_API_KEY is not set/);
  });

  it('calls the Gemini OpenAI-compatible endpoint with a stubbed fetch', async () => {
    process.env.GEMINI_API_KEY = 'gemini-test-key';
    const calls: Array<{ url: string; auth: string | null; body: Record<string, unknown> }> = [];
    setFetchForTests(async (input, init) => {
      const headers = new Headers(init?.headers);
      calls.push({
        url: String(input),
        auth: headers.get('Authorization'),
        body: JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>,
      });
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: '{"ok":true}' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const content = await createHttpAiClient().complete('Return JSON.');
    assert.equal(content, '{"ok":true}');
    assert.equal(calls.length, 1);
    assert.equal(
      calls[0].url,
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    );
    assert.equal(calls[0].auth, 'Bearer gemini-test-key');
    assert.equal(calls[0].body.model, 'gemini-2.5-flash');
  });
});
