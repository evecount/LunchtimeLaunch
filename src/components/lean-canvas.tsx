'use client';

import React, { useState } from 'react';
import { useLeanCanvasStore } from '@/lib/store';
import { LEAN_CANVAS_SECTIONS } from '@/lib/constants';
import { refinePersonaAction, researchMarketRateAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Wand2, Rocket, Circle, Square, Shield, Diamond, Aperture, Atom, Box, Briefcase, Cloud, Code, Cog, Compass, Cpu, Crown, Database, Feather, Flag, Flame, Flower, Globe, Heart, Key, Leaf, LifeBuoy, Lock, Magnet, Moon, Mountain, Palette, Puzzle, Sprout, Star, Sun, ToyBrick, TreePine, Trophy, Umbrella, Wind, Zap } from 'lucide-react';
import { downloadMarkdown } from '@/lib/markdown';
import { cn } from '@/lib/utils';

const ICONS = [
  { id: 'aperture', icon: <Aperture /> }, { id: 'atom', icon: <Atom /> }, { id: 'box', icon: <Box /> }, { id: 'briefcase', icon: <Briefcase /> },
  { id: 'cloud', icon: <Cloud /> }, { id: 'code', icon: <Code /> }, { id: 'cog', icon: <Cog /> }, { id: 'compass', icon: <Compass /> },
  { id: 'cpu', icon: <Cpu /> }, { id: 'crown', icon: <Crown /> }, { id: 'database', icon: <Database /> }, { id: 'feather', icon: <Feather /> },
  { id: 'flag', icon: <Flag /> }, { id: 'flame', icon: <Flame /> }, { id: 'flower', icon: <Flower /> }, { id: 'globe', icon: <Globe /> },
  { id: 'heart', icon: <Heart /> }, { id: 'key', icon: <Key /> }, { id: 'leaf', icon: <Leaf /> }, { id: 'life-buoy', icon: <LifeBuoy /> },
  { id: 'lock', icon: <Lock /> }, { id: 'magnet', icon: <Magnet /> }, { id: 'moon', icon: <Moon /> }, { id: 'mountain', icon: <Mountain /> },
  { id: 'palette', icon: <Palette /> }, { id: 'puzzle', icon: <Puzzle /> }, { id: 'rocket', icon: <Rocket /> }, { id: 'sprout', icon: <Sprout /> },
  { id: 'star', icon: <Star /> }, { id: 'sun', icon: <Sun /> }, { id: 'toy-brick', icon: <ToyBrick /> }, { id: 'tree-pine', icon: <TreePine /> },
  { id: 'trophy', icon: <Trophy /> }, { id: 'umbrella', icon: <Umbrella /> }, { id: 'wind', icon: <Wind /> }, { id: 'zap', icon: <Zap /> },
];

const SHAPES = [
  { id: 'circle', icon: <Circle /> },
  { id: 'square', icon: <Square /> },
  { id: 'shield', icon: <Shield /> },
  { id: 'diamond', icon: <Diamond /> },
];

export function LeanCanvas({ onBack }: { onBack: () => void }) {
  const { data, updateField, isInitialized } = useLeanCanvasStore();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const handleFocus = (id: string) => {
    setActiveSection(id);
  };

  const handleBlur = (id: string) => {
    if (activeSection === id) {
      // Keep section active if interaction is with AI buttons
    }
  };

  const handleAIAction = async (field: keyof typeof data, action: 'refine' | 'research') => {
    setLoadingStates(prev => ({ ...prev, [field]: true }));
    try {
      let result;
      if (action === 'refine' && field === 'customerSegments') {
        const existingAnswers = Object.entries(data)
          .filter(([key, value]) => key !== 'customerSegments' && value)
          .map(([key, value]) => `${LEAN_CANVAS_SECTIONS.find(s => s.id === key)?.title}: ${value}`)
          .join('\n');
        
        result = await refinePersonaAction({
          customerPersona: data.customerSegments,
          existingAnswers,
        });

        if (result.success && result.data?.refinedPersona) {
          updateField('customerSegments', result.data.refinedPersona);
          toast({ title: "Persona refined successfully!" });
        } else {
          throw new Error(result.error || 'Failed to get a response from the AI.');
        }

      } else if (action === 'research' && (field === 'costStructure' || field === 'revenueStreams')) {
        result = await researchMarketRateAction({
            businessExpense: data[field]
        });

        if (result.success && result.data?.marketRateEstimate) {
            const updatedValue = `${data[field]}\n\n**Market Rate Research:**\n${result.data.marketRateEstimate}`;
            updateField(field, updatedValue);
            toast({ title: 'Market rate research complete!' });
        } else {
            throw new Error(result.error || 'Failed to get a response from the AI.');
        }
      }
    } catch (error: any) {
      toast({
        title: 'AI Action Failed',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, [field]: false }));
    }
  };


  if (!isInitialized) {
    return <div>Loading Canvas...</div>;
  }

  const logoShape = data.logo_shape || 'circle';
  const textInside = data.logo_text_inside ? JSON.parse(data.logo_text_inside) : false;
  const companyName = data.company_name || 'Your Co.';
  const SelectedIcon = [...SHAPES, ...ICONS].find(s => s.id === logoShape)?.icon;


  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Go Back</span>
              </Button>
              <div className="flex items-center gap-4">
                <div className={cn(
                       "relative w-16 h-16 flex items-center justify-center text-foreground",
                       !textInside && "flex-col"
                   )}>
                    {SelectedIcon && React.cloneElement(SelectedIcon, { className: 'h-12 w-12' })}
                    {textInside && (
                        <span className="absolute text-xs font-bold text-foreground font-sans text-center break-words max-w-full px-1">
                            {companyName}
                        </span>
                    )}
                    {!textInside && (
                        <span className="text-sm font-bold text-foreground font-sans text-center break-words max-w-[6rem] mt-1">
                            {companyName}
                        </span>
                   )}
                </div>
                <h1 className="text-3xl font-bold">Lean Canvas</h1>
              </div>
            </div>
            <Button onClick={() => downloadMarkdown(data)}>Download as Markdown</Button>
        </div>
        <p className="text-muted-foreground mb-8 max-w-3xl">
            This is your Lean Canvas, a one-page business plan. Fill out each card to capture the most critical assumptions about your business. It's designed to be fast, concise, and effective. Click on any card to start editing.
        </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {LEAN_CANVAS_SECTIONS.map((section) => (
          <Card key={section.id} className={`transition-all duration-300 ${activeSection === section.id ? 'shadow-2xl scale-105' : 'shadow-md'} ${section.id === 'uniqueValueProposition' ? 'lg:col-span-1 xl:col-span-1':''}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <section.icon className="h-4 w-4 text-muted-foreground" />
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder={section.question}
                value={data[section.id] || ''}
                onChange={(e) => updateField(section.id, e.target.value)}
                onFocus={() => handleFocus(section.id)}
                onBlur={() => handleBlur(section.id)}
                className="w-full h-48 resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
               <div className="flex justify-end mt-2 space-x-2">
                {section.id === 'customerSegments' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleAIAction('customerSegments', 'refine')}
                    disabled={loadingStates['customerSegments']}
                    className="flex items-center gap-1"
                  >
                    {loadingStates['customerSegments'] ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                    Refine
                  </Button>
                )}
                 {(section.id === 'costStructure' || section.id === 'revenueStreams') && (
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAIAction(section.id, 'research')}
                        disabled={loadingStates[section.id]}
                        className="flex items-center gap-1"
                    >
                        {loadingStates[section.id] ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Wand2 className="h-4 w-4" />
                        )}
                        Research
                    </Button>
                 )}
              </div>
            </CardContent>
          </Card>
        ))}
         <Card className="bg-primary text-primary-foreground transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Rocket className="h-4 w-4" />
                    Ready to Launch?
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center text-center h-full pb-6">
                <div className="flex-grow flex flex-col items-center justify-center">
                    <p className="text-base font-semibold mb-4">
                        Let's bring your idea to market.
                    </p>
                    <p className="text-sm opacity-90 mb-6">
                        Schedule a free consultation to discuss your vision and how we can help build and launch your app.
                    </p>
                </div>
                <Button variant="secondary" className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                    Book a Free Consultation
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
