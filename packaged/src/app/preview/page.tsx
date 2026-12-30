'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RefundNote } from '@/components/RefundNote';
import type { Preview } from '@/lib/types';

function PreviewInner() {
  const params = useSearchParams();
  const orderId = params.get('orderId') || '';
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('ll-preview');
    if (stored) setPreview(JSON.parse(stored) as Preview);
  }, []);

  async function checkout() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Checkout could not start.');
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout could not start.');
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <div className="topbar">
        <a className="brand" href="/">LunchtimeLaunch</a>
        <span className="price">US$9 one-time</span>
      </div>
      <section className="card">
        <h1>Free preview</h1>
        <p className="muted">
          This preview is formatted from your intake. No AI call has been made.
        </p>
        {preview ? (
          <div className="preview-grid">
            <article className="card block">
              <h3>Problem</h3>
              <p>{preview.problem}</p>
            </article>
            <article className="card block">
              <h3>Customer segments</h3>
              <p>{preview.customerSegments}</p>
            </article>
          </div>
        ) : (
          <p className="muted">Return to the intake if this preview is missing.</p>
        )}
        <div className="note" style={{ marginTop: 16 }}>
          The paid Lean Canvas restates your answers into nine blocks and three validation
          actions. It does not invent market sizes, competitor reviews, or financial rates.
        </div>
        {error ? <div className="error" style={{ marginTop: 16 }}>{error}</div> : null}
        <div className="row" style={{ marginTop: 18 }}>
          <a className="btn secondary" href="/questionnaire">Edit intake</a>
          <button className="btn" type="button" onClick={() => void checkout()} disabled={!orderId || busy}>
            {busy ? 'Opening Checkout…' : 'Pay US$9 and generate'}
          </button>
        </div>
        <RefundNote />
      </section>
    </main>
  );
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<main className="shell"><p>Loading preview…</p></main>}>
      <PreviewInner />
    </Suspense>
  );
}
