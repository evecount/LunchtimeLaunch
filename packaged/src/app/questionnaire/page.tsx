'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { EMPTY_INTAKE } from '@/lib/intake';
import type { Intake } from '@/lib/types';

const STEPS: Array<{
  key: keyof Intake;
  title: string;
  help: string;
  multiline?: boolean;
}> = [
  { key: 'companyName', title: 'Company name', help: 'What should appear on the canvas?' },
  { key: 'founderName', title: 'Founder name', help: 'Optional. Used only as context.' },
  { key: 'industry', title: 'Industry', help: 'For example: local bakery, B2B software, tutoring.' },
  {
    key: 'problem',
    title: 'Problem',
    help: 'What problem are you solving, in your own words?',
    multiline: true,
  },
  {
    key: 'customerSegments',
    title: 'Customer segments',
    help: 'Who has this problem? Be specific about the people you can actually reach.',
    multiline: true,
  },
  {
    key: 'solution',
    title: 'Solution',
    help: 'How do you solve the problem today or plan to solve it?',
    multiline: true,
  },
  {
    key: 'uniqueValueProposition',
    title: 'Unique value proposition',
    help: 'Why would this customer pick you? Write it as your current hypothesis.',
    multiline: true,
  },
  {
    key: 'channels',
    title: 'Channels',
    help: 'How will you reach those customers?',
    multiline: true,
  },
  {
    key: 'revenueStreams',
    title: 'Revenue streams',
    help: 'How do you plan to make money? Use only figures you already believe. These stay labelled as working assumptions.',
    multiline: true,
  },
  {
    key: 'costStructure',
    title: 'Cost structure',
    help: 'List costs you already know. Do not guess market rates here.',
    multiline: true,
  },
  {
    key: 'startupCapitalNotes',
    title: 'Startup capital notes',
    help: 'Optional. Record only capital figures you already have. These are your working assumptions.',
    multiline: true,
  },
  {
    key: 'keyMetrics',
    title: 'Key metrics',
    help: 'Which numbers will tell you the idea is working?',
    multiline: true,
  },
  {
    key: 'unfairAdvantage',
    title: 'Unfair advantage',
    help: 'What do you have that is hard to copy? If you are unsure, say so.',
    multiline: true,
  },
  {
    key: 'competitorNotes',
    title: 'Competitor notes',
    help: 'Optional. Write only competitors you already know. This tool does not research competitors.',
    multiline: true,
  },
  {
    key: 'email',
    title: 'Email for delivery',
    help: 'Optional. If you add an email and delivery is configured, we can send the download links after payment.',
  },
];

export default function QuestionnairePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [intake, setIntake] = useState<Intake>(EMPTY_INTAKE);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const current = STEPS[step];
  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  function update(value: string) {
    setIntake((prev) => ({ ...prev, [current.key]: value }));
  }

  async function finish() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(intake),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not build the preview.');
      sessionStorage.setItem('ll-order', data.orderId);
      sessionStorage.setItem('ll-preview', JSON.stringify(data.preview));
      router.push(`/preview?orderId=${encodeURIComponent(data.orderId)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build the preview.');
    } finally {
      setBusy(false);
    }
  }

  function next() {
    if ((current.key === 'companyName' || current.key === 'problem' || current.key === 'customerSegments') && !intake[current.key].trim()) {
      setError('This answer is required.');
      return;
    }
    setError('');
    if (step === STEPS.length - 1) {
      void finish();
      return;
    }
    setStep((value) => value + 1);
  }

  return (
    <main className="shell">
      <div className="topbar">
        <a className="brand" href="/">LunchtimeLaunch</a>
        <span className="muted">Step {step + 1} of {STEPS.length}</span>
      </div>
      <div className="progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <section className="card" style={{ marginTop: 18 }}>
        <h1>{current.title}</h1>
        <p className="muted">{current.help}</p>
        <div className="stack">
          {current.multiline ? (
            <textarea
              value={intake[current.key]}
              onChange={(event) => update(event.target.value)}
              maxLength={2000}
            />
          ) : (
            <input
              value={intake[current.key]}
              onChange={(event) => update(event.target.value)}
              maxLength={current.key === 'email' ? 254 : 2000}
              type={current.key === 'email' ? 'email' : 'text'}
            />
          )}
          {error ? <div className="error">{error}</div> : null}
          <div className="row">
            <button className="btn secondary" type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0 || busy}>
              Back
            </button>
            <button className="btn" type="button" onClick={next} disabled={busy}>
              {step === STEPS.length - 1 ? (busy ? 'Building preview…' : 'See free preview') : 'Next'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
