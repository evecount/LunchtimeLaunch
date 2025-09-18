'use client';

import { useState, useTransition } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { researchMarketRateAction } from '@/lib/actions';
import { BadgeDollarSign, Loader2, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface MarketRateToolProps {
  onResult: (result: string) => void;
}

export function MarketRateTool({ onResult }: MarketRateToolProps) {
  const [expense, setExpense] = useState('');
  const [isResearching, startTransition] = useTransition();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const { toast } = useToast();

  const handleResearch = () => {
    if (!expense.trim()) {
      toast({
        variant: 'destructive',
        title: 'Input needed',
        description: 'Please enter a business expense to research.',
      });
      return;
    }

    startTransition(async () => {
      const result = await researchMarketRateAction({ businessExpense: expense });
      if (result.success && result.data) {
        const fullResult = `${expense}: ${result.data.marketRateEstimate}`;
        onResult(fullResult);
        toast({
          title: 'Rate Added',
          description: `Research for "${expense}" has been added to the list.`,
        });
        setExpense('');
        setPopoverOpen(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error || 'Failed to research market rate.',
        });
      }
    });
  };

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <BadgeDollarSign className="mr-2 h-4 w-4 text-accent" />
          Research Market Rate
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Market Research</h4>
            <p className="text-sm text-muted-foreground">
              Research typical market rates for business expenses.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="expense">Business Expense</Label>
            <Input
              id="expense"
              value={expense}
              onChange={e => setExpense(e.target.value)}
              placeholder="e.g., Website hosting"
            />
          </div>
          <Button onClick={handleResearch} disabled={isResearching}>
            {isResearching ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Search className="mr-2 h-4 w-4" />
            )}
            Research and Add
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
