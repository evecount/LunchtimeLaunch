'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LeanCanvas } from '@/components/lean-canvas';
import { Questionnaire } from '@/components/questionnaire';
import { Mail } from 'lucide-react';

export default function Home() {
  const [currentView, setCurrentView] = useState('welcome');
  const [email, setEmail] = useState('');

  const handleStart = (view: 'questionnaire' | 'canvas') => {
    setCurrentView(view);
  };
  
  if (currentView === 'canvas') {
    return <LeanCanvas onBack={() => setCurrentView('welcome')} />;
  }

  if (currentView === 'questionnaire') {
    return <Questionnaire onBack={() => setCurrentView('welcome')} onFinish={() => setCurrentView('canvas')} />;
  }

  return (
    <div className="w-full min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl md:text-5xl font-headline text-accent mb-4">
          The Lunchtime Launch
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-8">
          Become a founder in less than an hour.
        </p>

        <div className="bg-card p-8 rounded-lg shadow-lg border border-border text-left mb-8">
            <h2 className="text-2xl font-bold font-headline text-accent mb-4">How It Works</h2>
            <p className="text-muted-foreground mb-6">
                Whether you're on your lunch break or ready for launch, this guided workshop helps you build a professional business plan in under an hour. Treat this as a real pitch session: think clearly, be concise, and articulate your vision.
            </p>

            <div className="relative p-6 border-l-2 border-primary">
                <div className="mb-6">
                    <h3 className="font-bold text-lg text-accent">1. Guided Questionnaire</h3>
                    <p className="text-muted-foreground">Answer a series of questions designed to make you think like a VC-backed founder.</p>
                </div>
                <div className="mb-6">
                    <h3 className="font-bold text-lg text-accent">2. Timed Exercise</h3>
                    <p className="text-muted-foreground">A 50-minute timer keeps you focused and on track.</p>
                </div>
                <div className="mb-6">
                    <h3 className="font-bold text-lg text-accent">3. Instant Business Plan</h3>
                    <p className="text-muted-foreground">Generate a professional Lean Canvas and a shareable pitch document.</p>
                </div>
                 <div>
                    <h3 className="font-bold text-lg text-accent">Ready to Build Your App?</h3>
                    <p className="text-muted-foreground">Once your business plan is solid, Motion and Still can help bring your vision to life. We specialize in getting apps to market, fast.</p>
                </div>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => handleStart('questionnaire')}
          >
            Start the Guided Pitch
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => handleStart('canvas')}
          >
            Go to Lean Canvas
          </Button>
        </div>

        <div className="mt-12 max-w-md mx-auto">
            <p className="text-muted-foreground mb-4">Enter your email to save your progress and get back to it anytime.</p>
            <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-grow">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        type="email" 
                        placeholder="your.email@example.com"
                        className="pl-10 w-full"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <Button className="w-full sm:w-auto">Save & Continue</Button>
            </div>
             <p className="text-xs text-muted-foreground mt-3">
                <span className="font-bold">Privacy first.</span> We will never see your business plan. Your data is saved locally in your browser. We only store your email to send you a link to your plan.
            </p>
        </div>

      </div>
    </div>
  );
}
