'use client';

import { Gem, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Timer } from '@/components/canvas-pilot/Timer';
import { downloadMarkdown } from '@/lib/markdown';
import type { LeanCanvasData } from '@/lib/types';

interface HeaderProps {
  data: LeanCanvasData;
}

export function Header({ data }: HeaderProps) {
  const handleExport = () => {
    downloadMarkdown(data);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-2">
          <Gem className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground font-headline">CanvasPilot</h1>
        </div>
        <div className="flex items-center gap-4">
          <Timer />
          <Button onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export to Markdown
          </Button>
        </div>
      </div>
    </header>
  );
}
