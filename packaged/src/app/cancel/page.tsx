'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { RefundNote } from '@/components/RefundNote';

function CancelInner() {
  const params = useSearchParams();
  const orderId = params.get('orderId') || '';
  return (
    <main className="shell">
      <div className="topbar">
        <a className="brand" href="/">LunchtimeLaunch</a>
      </div>
      <section className="card">
        <h1>Checkout cancelled</h1>
        <p className="muted">No payment was taken, and no AI generation was started.</p>
        <p>
          <a className="btn" href={orderId ? `/preview?orderId=${encodeURIComponent(orderId)}` : '/questionnaire'}>
            Return to preview
          </a>
        </p>
        <RefundNote />
      </section>
    </main>
  );
}

export default function CancelPage() {
  return (
    <Suspense fallback={<main className="shell"><p>Loading…</p></main>}>
      <CancelInner />
    </Suspense>
  );
}
