'use client';

import { useState, useEffect } from 'react';
import { Timer as TimerIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const EXERCISE_DURATION = 20 * 60; // 20 minutes in seconds

export function Timer() {
  const [timeLeft, setTimeLeft] = useState(EXERCISE_DURATION);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      const startTime = parseInt(localStorage.getItem('canvasPilotTimerStart') || '0', 10);
      const now = Math.floor(Date.now() / 1000);

      if (startTime > 0 && now - startTime < EXERCISE_DURATION) {
        setTimeLeft(EXERCISE_DURATION - (now - startTime));
      } else {
        localStorage.setItem('canvasPilotTimerStart', now.toString());
      }
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;

    if (timeLeft <= 0) {
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, isClient]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (!isClient) {
    return (
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground tabular-nums">
        <TimerIcon className="h-4 w-4" />
        <span>--:--</span>
      </div>
    );
  }

  const isLowTime = timeLeft < 5 * 60; // Less than 5 minutes

  return (
    <div
      className={cn(
        'flex items-center gap-2 text-sm font-medium tabular-nums rounded-full px-3 py-1',
        isLowTime
          ? 'bg-destructive/10 text-destructive'
          : 'bg-secondary text-secondary-foreground'
      )}
      title="Time remaining for the exercise"
    >
      <TimerIcon className="h-4 w-4" />
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}
