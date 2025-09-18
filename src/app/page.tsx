'use client';

import { Header } from '@/components/canvas-pilot/Header';
import { LeanCanvas } from '@/components/canvas-pilot/LeanCanvas';
import { Questionnaire } from '@/components/canvas-pilot/Questionnaire';
import Loading from '@/app/loading';
import { useLeanCanvasStore } from '@/lib/store';

export default function CanvasPilotPage() {
  const { data, updateField, isInitialized } = useLeanCanvasStore();

  if (!isInitialized) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header data={data} />
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 md:p-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="lg:pr-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2 font-headline">
              Your Lean Canvas
            </h1>
            <p className="text-muted-foreground mb-6">
              Answer the questions below to build your business plan. The canvas will update as you type.
            </p>
            <Questionnaire data={data} updateField={updateField} />
          </div>
          <div className="relative">
            <div className="lg:sticky lg:top-24">
              <LeanCanvas data={data} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
