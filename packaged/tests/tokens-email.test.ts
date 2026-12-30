import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { createHmac } from 'node:crypto';
import { verifyResendSignature } from '../src/lib/email';
import { signDownloadToken, verifyDownloadToken } from '../src/lib/tokens';
import { setupTestEnv } from './helpers';

describe('download tokens and email HMAC', () => {
  beforeEach(async () => {
    await setupTestEnv();
  });

  it('signs and verifies download tokens', async () => {
    const token = await signDownloadToken('ord_tok', 'pdf');
    assert.equal(await verifyDownloadToken(token, 'ord_tok', 'pdf'), true);
    assert.equal(await verifyDownloadToken(token, 'ord_tok', 'md'), false);
    assert.equal(await verifyDownloadToken('bad.token', 'ord_tok', 'pdf'), false);
  });

  it('verifies Resend HMAC signatures when the webhook secret is set', () => {
    process.env.RESEND_WEBHOOK_SECRET = 'whsec_' + Buffer.from('resend-secret').toString('base64');
    const payload = '{"type":"email.delivered"}';
    const id = 'msg_1';
    const timestamp = String(Math.floor(Date.now() / 1000));
    const secret = Buffer.from('resend-secret');
    const signature = createHmac('sha256', secret).update(`${id}.${timestamp}.${payload}`).digest('base64');
    const headers = new Headers({
      'svix-id': id,
      'svix-timestamp': timestamp,
      'svix-signature': `v1,${signature}`,
    });
    assert.equal(verifyResendSignature(payload, headers), true);
    headers.set('svix-signature', 'v1,aaaa');
    assert.equal(verifyResendSignature(payload, headers), false);
  });
});
