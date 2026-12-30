import { NextResponse } from 'next/server';
import { getBackend } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  const db = await getBackend();
  return NextResponse.json({ ok: true, storage: db.kind });
}
