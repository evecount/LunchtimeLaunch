import { createHmac, timingSafeEqual } from 'node:crypto';
import { signDownloadToken } from './tokens';
import type { Order } from './types';

export async function sendDeliveryEmail(order: Order, baseUrl: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = order.email?.trim();
  if (!apiKey || !to || !order.canvas) return false;

  const pdfToken = await signDownloadToken(order.id, 'pdf');
  const mdToken = await signDownloadToken(order.id, 'md');
  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'LunchtimeLaunch <noreply@evecount.com>';
  const pdfUrl = `${baseUrl}/api/download?orderId=${encodeURIComponent(order.id)}&format=pdf&token=${encodeURIComponent(pdfToken)}`;
  const mdUrl = `${baseUrl}/api/download?orderId=${encodeURIComponent(order.id)}&format=md&token=${encodeURIComponent(mdToken)}`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${order.canvas.companyName} Lean Canvas`,
      text: [
        `Your LunchtimeLaunch Lean Canvas for ${order.canvas.companyName} is ready.`,
        '',
        `PDF: ${pdfUrl}`,
        `Markdown: ${mdUrl}`,
        '',
        "Digital downloads are non-refundable once delivered, except in cases of technical error or duplicate charge—email gwen@evecount.com and we'll make it right.",
      ].join('\n'),
    }),
  });

  return response.ok;
}

export function verifyResendSignature(payload: string, headers: Headers): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  if (!secret) return false;
  const id = headers.get('svix-id') ?? '';
  const timestamp = headers.get('svix-timestamp') ?? '';
  const signatureHeader = headers.get('svix-signature') ?? '';
  if (!id || !timestamp || !signatureHeader) return false;

  const decoded = secret.startsWith('whsec_')
    ? Buffer.from(secret.slice(6), 'base64')
    : Buffer.from(secret, 'utf8');
  const expected = createHmac('sha256', decoded)
    .update(`${id}.${timestamp}.${payload}`)
    .digest('base64');

  return signatureHeader.split(' ').some((part) => {
    const value = part.includes(',') ? part.split(',')[1] : part.replace(/^v1,/, '');
    try {
      const a = Buffer.from(value);
      const b = Buffer.from(expected);
      return a.length === b.length && timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}
