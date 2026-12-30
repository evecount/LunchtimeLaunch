'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RefundNote } from '@/components/RefundNote';
import { CANVAS_BLOCKS, type LeanCanvas } from '@/lib/types';

type FulfillResponse = {
  status: string;
  canvas: LeanCanvas | null;
  generationError: string | null;
  downloads: { pdf: string; markdown: string } | null;
  error?: string;
};

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get('session_id') || '';
  const [data, setData] = useState<FulfillResponse | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  const fulfill = useCallback(async (retry = false) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(retry ? '/api/retry' : '/api/fulfill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const json = (await response.json()) as FulfillResponse;
      if (!response.ok) throw new Error(json.error || 'Could not verify payment.');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify payment.');
    } finally {
      setBusy(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) void fulfill(false);
    else {
      setBusy(false);
      setError('Missing Checkout session.');
    }
  }, [fulfill, sessionId]);

  return (
    <main className="shell">
      <div className="topbar">
        <a className="brand" href="/">LunchtimeLaunch</a>
        <span className="price">Paid download</span>
      </div>
      <section className="card">
        <h1>Your Lean Canvas</h1>
        {busy ? <p className="muted">Verifying payment and preparing your download…</p> : null}
        {error ? <div className="error">{error}</div> : null}
        {data?.status === 'failed' ? (
          <div className="stack">
            <div className="error">{data.generationError || 'Generation failed after payment.'}</div>
            <p className="muted">You can retry without paying again.</p>
            <button className="btn" type="button" onClick={() => void fulfill(true)} disabled={busy}>
              Retry generation
            </button>
          </div>
        ) : null}
        {data?.canvas ? (
          <div className="stack">
            <p className="note">{data.canvas.disclaimer}</p>
            <div className="canvas-grid">
              {CANVAS_BLOCKS.map((block) => (
                <article className="card block" key={block.id}>
                  <h3>{block.title}</h3>
                  <p>{data.canvas?.[block.id]}</p>
                </article>
              ))}
            </div>
            <article className="card">
              <h3>Next validation actions</h3>
              <ol>
                {data.canvas.nextActions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ol>
            </article>
            {data.downloads ? (
              <div className="row">
                <a className="btn" href={data.downloads.pdf}>Download PDF</a>
                <a className="btn secondary" href={data.downloads.markdown}>Download Markdown</a>
              </div>
            ) : null}
          </div>
        ) : null}
        <RefundNote />
      </section>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className="shell"><p>Loading…</p></main>}>
      <SuccessInner />
    </Suspense>
  );
}
