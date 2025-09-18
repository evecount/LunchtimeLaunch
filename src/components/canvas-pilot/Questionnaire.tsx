'use client';

import React, { useState, useTransition } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { LEAN_CANVAS_SECTIONS } from '@/lib/constants';
import type { LeanCanvasData, CanvasSectionId } from '@/lib/types';
import { refinePersonaAction } from '@/lib/actions';
import { Wand2, Loader2, Sparkles, Upload } from 'lucide-react';
import { MarketRateTool } from './MarketRateTool';

interface QuestionnaireProps {
  data: LeanCanvasData;
  updateField: (field: CanvasSectionId, value: string) => void;
}

export function Questionnaire({ data, updateField }: QuestionnaireProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [refinedPersona, setRefinedPersona] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);

  const handleRefinePersona = () => {
    setIsRefining(true);
    startTransition(async () => {
      const existingAnswers = JSON.stringify({
        problem: data.problem,
        solution: data.solution,
        uniqueValueProposition: data.uniqueValueProposition,
      });

      const result = await refinePersonaAction({
        customerPersona: data.customerSegments,
        existingAnswers,
      });

      if (result.success && result.data) {
        setRefinedPersona(result.data.refinedPersona);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error || 'Failed to get AI suggestion.',
        });
      }
      setIsRefining(false);
    });
  };

  const applyRefinedPersona = () => {
    if (refinedPersona) {
      updateField('customerSegments', refinedPersona);
    }
    setRefinedPersona(null);
  };
  
  const addTextToField = (field: CanvasSectionId, text: string) => {
    const currentText = data[field];
    const newText = currentText ? `${currentText}\n- ${text}` : `- ${text}`;
    updateField(field, newText);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateField('supportingDocuments', file.name);
    }
  };


  return (
    <>
      <Accordion type="single" collapsible className="w-full" defaultValue="problem">
        {LEAN_CANVAS_SECTIONS.map(section => (
          <AccordionItem value={section.id} key={section.id}>
            <AccordionTrigger className="text-lg font-semibold hover:no-underline font-headline">
              {section.title}
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-muted-foreground">{section.question}</p>
              {section.id === 'supportingDocuments' ? (
                <div>
                   <label htmlFor="file-upload" className="flex items-center gap-2 cursor-pointer text-sm font-medium text-primary hover:underline">
                      <Upload className="h-4 w-4" />
                      {data.supportingDocuments ? `Selected: ${data.supportingDocuments}` : 'Upload a file'}
                  </label>
                  <Input 
                    id="file-upload"
                    type="file" 
                    onChange={handleFileChange}
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.txt,.md"
                  />
                  {data.supportingDocuments && (
                    <Button variant="link" size="sm" className="px-0 h-auto text-destructive" onClick={() => updateField('supportingDocuments', '')}>
                      Remove
                    </Button>
                  )}
                </div>
              ) : (
                <Textarea
                  value={data[section.id]}
                  onChange={e => updateField(section.id, e.target.value)}
                  placeholder={`Enter details for ${section.title}...`}
                  className="min-h-[120px] text-base"
                />
              )}
              {section.id === 'customerSegments' && (
                <Button variant="outline" onClick={handleRefinePersona} disabled={isRefining}>
                  {isRefining ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4 text-primary" />
                  )}
                  Refine with AI
                </Button>
              )}
               {(section.id === 'costStructure' || section.id === 'revenueStreams') && (
                <MarketRateTool 
                  onResult={(result) => addTextToField(section.id, result)} 
                />
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Dialog open={!!refinedPersona} onOpenChange={() => setRefinedPersona(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary"/> AI Suggestion
            </DialogTitle>
            <DialogDescription>
              Here's an AI-powered refinement for your customer persona.
            </DialogDescription>
          </DialogHeader>
          <div className="my-4 p-4 bg-secondary rounded-md text-sm whitespace-pre-wrap">
            {refinedPersona}
          </div>
          <DialogFooter className="sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setRefinedPersona(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={applyRefinedPersona}>
              Apply Suggestion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
