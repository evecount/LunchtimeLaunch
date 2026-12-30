import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { getSecret } from './db';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export async function getDownloadSecret(): Promise<string> {
  const fromEnv = process.env.DOWNLOAD_TOKEN_SECRET?.trim();
  if (fromEnv) return fromEnv;
  return getSecret('DOWNLOAD_TOKEN_SECRET');
}

export async function signDownloadToken(orderId: string, format: 'pdf' | 'md'): Promise<string> {
  const secret = await getDownloadSecret();
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = `${orderId}.${format}.${exp}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export async function verifyDownloadToken(
  token: string,
  orderId: string,
  format: 'pdf' | 'md',
): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 4) return false;
  const [tokenOrderId, tokenFormat, expRaw, sig] = parts;
  if (tokenOrderId !== orderId || tokenFormat !== format) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const secret = await getDownloadSecret();
  const payload = `${tokenOrderId}.${tokenFormat}.${expRaw}`;
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function signClaimToken(orderId: string): Promise<string> {
  const secret = await getDownloadSecret();
  const sig = createHmac('sha256', secret).update(`claim.${orderId}`).digest('hex');
  return `${orderId}.${sig}`;
}

export async function verifyClaimToken(token: string): Promise<string | null> {
  const split = token.lastIndexOf('.');
  if (split <= 0) return null;
  const orderId = token.slice(0, split);
  const sig = token.slice(split + 1);
  const secret = await getDownloadSecret();
  const expected = createHmac('sha256', secret).update(`claim.${orderId}`).digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return orderId;
}

export const CLAIM_COOKIE = 'll_claim';

export function claimCookieHeader(token: string, secure = false): string {
  return `${CLAIM_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure ? '; Secure' : ''}`;
}

export function randomId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString('hex')}`;
}

export function integrationIdentifier(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  let suffix = '';
  const bytes = randomBytes(8);
  for (const byte of bytes) suffix += alphabet[byte % alphabet.length];
  return `lunchtime_launch_${suffix}`;
}
