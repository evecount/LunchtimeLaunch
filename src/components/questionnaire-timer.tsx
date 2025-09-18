'use client';

import React, { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Clock } from 'lucide-react';

const TOTAL_TIME = 50 * 60; // 50 minutes in seconds

export function QuestionnaireTimer({ isPaused }: { isPaused: boolean }) {
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME);

  useEffect(() => {
    if (isPaused || timeRemaining <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const progress = ((TOTAL_TIME - timeRemaining) / TOTAL_TIME) * 100;

  return (
    <div className="w-full bg-card p-4 rounded-lg shadow-md border border-border">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-medium text-accent">
          <Clock className="h-4 w-4" />
          <span>Lunchtime Launch Timer</span>
        </div>
        <div className="text-lg font-bold font-mono text-foreground">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>
      <Progress value={progress} className="h-2" />
      <p className="text-xs text-muted-foreground mt-2">
        Stay focused. You're on the clock to build your business plan.
      </p>
    </div>
  );
}
