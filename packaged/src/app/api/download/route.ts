import { getOrder } from '@/lib/db';
import { jsonError } from '@/lib/http';
import { generatePdf } from '@/lib/pdf';
import { verifyDownloadToken } from '@/lib/tokens';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get('orderId')?.trim() ?? '';
  const format = url.searchParams.get('format') === 'md' ? 'md' : 'pdf';
  const token = url.searchParams.get('token')?.trim() ?? '';

  if (!orderId || !token) return jsonError('Missing download token.', 400);
  if (!(await verifyDownloadToken(token, orderId, format))) {
    return jsonError('Download link is invalid or expired.', 403);
  }

  const order = await getOrder(orderId);
  if (!order || order.status === 'refunded') {
    return jsonError('This download is no longer available.', 403);
  }
  if (order.status !== 'ready' || !order.canvas || !order.markdown) {
    return jsonError('The Lean Canvas is not ready yet.', 409);
  }

  const filename = `${order.canvas.companyName.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'lean-canvas'}`;

  if (format === 'md') {
    return new Response(order.markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}.md"`,
      },
    });
  }

  const pdf = await generatePdf(order.canvas);
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}.pdf"`,
    },
  });
}
