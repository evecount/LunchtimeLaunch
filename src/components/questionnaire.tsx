'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Wand2, Loader2, Circle, Square, Shield, Diamond, Aperture, Atom, Box, Briefcase, Cloud, Code, Cog, Compass, Cpu, Crown, Database, Feather, Flag, Flame, Flower, Globe, Heart, Key, Leaf, LifeBuoy, Lock, Magnet, Moon, Mountain, Palette, Puzzle, Rocket, Star, Sun, ToyBrick, TreePine, Trophy, Umbrella, Wind, Zap, Sprout } from 'lucide-react';
import { useLeanCanvasStore } from '@/lib/store';
import { refinePersonaAction, researchMarketRateAction, analyzeStartupCostsAction, researchCompetitorsAction, refineSolutionAction, generateUvpSuggestionsAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { QuestionnaireTimer } from './questionnaire-timer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

const QUESTIONNAIRE_POSITION_KEY = 'questionnairePosition';

// This should be fetched from a central place
const questions = [
    { key: 'company_name', title: '1. Company Name & Logo', description: 'What is the name of your company? Let\'s create a simple logo for it.', type: 'logo-builder' },
    { key: 'founder_name', title: '2. Founder Name', description: 'What is the name of the founder?', type: 'text-input' },
    { key: 'industry', title: '3. Industry', description: 'What industry is your business in? (e.g., SaaS, E-commerce, Health & Wellness)', type: 'text-input' },
    {
        key: 'problem',
        title: '4. Product & Problem',
        description: 'Is your offering a product or a service? And what is your personal motivation for starting this business? You can also check the boxes below to add notes about your preparation for starting a business.',
        type: 'radio-and-checkboxes',
        options: {
            type: ['Product', 'Service'],
            personalMotivations: ['I want to earn extra money', 'It\'s a passive income model', 'It\'s a way to quit my job', 'I want to be my own boss and have more flexibility', 'I enjoy it', 'I have been thinking about it for a while'],
            productDifferentiators: ['Time-saving', 'Cost-saving', 'Eco-friendly', 'Health-focused', 'Unique quality', 'Community-building', 'Superior Customer Service', 'Ease of Use', 'Brand Story', 'Exclusive Features', 'Marketing Strategy', 'Locally-focused', 'Packaging', 'Skilled Founder / Domain Expertise'],
            special: ['Have you done in-depth market research?', 'Have you considered questions a VC would ask?', 'Have you considered how much funding you would need?', 'Have you considered the business life cycle of your product or service?']
        }
    },
    {
        key: 'customerSegments',
        title: '5. Customer Segments & Persona',
        description: "Defining your target audience is the first step to building a successful product. While it's important to be specific, think about the widest possible market for your product. For example, there's a limit to how many left-handed scissors you can sell. Who is your ideal customer? Define their persona and where they get their information.",
        type: 'persona-and-channels',
        options: {
            personaName: 'Give your persona a name (e.g., "Eco-Conscious Emily" or "Busy Mom Maria")',
            'Who will use your product or service?': ['Kids (Ages 4-8)', 'Tweens (Ages 9-12)', 'Teens (Ages 13-17)', 'Parents buying for their kids', '18-25 (Gen Z)', '26-40 (Millennials)', '41-55 (Gen X)', '56-70 (Baby Boomers)', '71+ (Seniors)'],
            lifeStage: ['Student', 'Young Professional', 'New Parents', 'Busy Professionals', 'Empty Nesters', 'Retirees'],
            lifestyle: ['Health-Conscious', 'Eco-Friendly', 'Budget-Conscious', 'Luxury Shoppers', 'Tech Enthusiasts', 'Fitness Buffs', 'Foodies', 'Travelers', 'Homebodies', 'Minimalists', 'Gamers', 'Pet Lovers'],
            values: ['Family-Oriented', 'Community-Minded', 'Career-Driven', 'Environmentally-Conscious'],
            disposableIncome: ['Low (budget-conscious)', 'Medium (comfortable)', 'High (affluent)'],
            contentChannels: ['Social Media (e.g., Instagram, TikTok)', 'Podcasts', 'YouTube', 'Blogs/Newsletters', 'Online Communities (e.g., Reddit, Facebook Groups)', 'Traditional Media (e.g., TV, magazines)', 'Events/Webinars']
        }
    },
    { key: 'competitors', title: '6. Competitors', description: 'Proving you\'ve considered your competition is a sign of a prepared founder. Who are your main competitors? Specify a geographic region to narrow your search and let Launch Bestie analyze them.', type: 'ai_competitor_analysis' },
    {
        key: 'uniqueValueProposition',
        title: '7. Unique Value Proposition',
        description: 'Your value proposition is a clear, compelling statement that explains why a customer should choose your product. Complete the following elevator pitch to define your unique value proposition.',
        type: 'elevator-pitch'
    },
    { key: 'solution', title: '8. Solution', description: 'Clear-ly define how your product or service solves your customer\'s problem. How do you plan to solve the problems you identified? What products or services do you offer?', type: 'textarea' },
    {
        key: 'startup_capital',
        title: '9. Startup Capital',
        description: 'Understanding your startup costs is essential for financial planning and securing funding. Let your Launch Bestie analyze your business info to estimate your startup costs. Specify a geographic region for more accurate results.',
        type: 'ai-analysis',
    },
    { key: 'cost_of_sale', title: '10. Cost of Sale', description: 'This helps you understand the direct costs associated with each sale, which is crucial for pricing and profitability analysis. For each product or service you sell, what is the direct cost associated with that sale?', type: 'textarea' },
    { key: 'profit_per_unit', title: '11. Profitability per Unit', description: 'This metric is the key to your long-term profitability and sustainability. Based on your revenue and cost, what is your expected profit per unit sold or service rendered? This is your key to long-term profitability.', type: 'textarea' },
    { key: 'channels', title: '12. Channels', description: 'Your channels are how you will get your product into the hands of your customers. How will you reach your customers? (e.g., social media, personal connections, events).', type: 'textarea' },
    { key: 'revenueStreams', title: '13. Revenue Streams', description: 'This defines how your business will generate income and is the lifeblood of your company. How will your business make money? (e.g., commissions, product sales, overrides).', type: 'textarea' },
    { key: 'costStructure', title: '14. Cost Structure', description: 'This outlines all the costs and expenses your business will incur while operating. What are your main costs? (e.g., product inventory, marketing, tools).', type: 'textarea' },
    {
        key: 'keyMetrics',
        title: '15. Key Metrics & Success',
        description: 'Tracking the right metrics is how you measure progress and make informed decisions. What are the key numbers that will tell you how your business is doing? And what does success look like for you in one year?',
        type: 'metrics-and-success',
        options: {
            keyMetrics: ['Customer Acquisition Cost (CAC)', 'Customer LifetimeValue (CLV)', 'Monthly Recurring Revenue (MRR)', 'Churn Rate', 'Conversion Rate'],
            successLookLike: ['Financial stability', 'A strong, engaged community', 'Recognition as a market leader', 'Personal fulfillment and work-life balance']
        }
    },
    { key: 'unfairAdvantage', title: '16. Unfair Advantage', description: 'This is your "secret sauce" that sets you apart from the competition. What do you have that your competitors can\'t easily buy or copy?', type: 'textarea' },
];

const SHAPES = [
  { id: 'circle', icon: <Circle className="h-12 w-12" /> },
  { id: 'square', icon: <Square className="h-12 w-12" /> },
  { id: 'shield', icon: <Shield className="h-12 w-12" /> },
  { id: 'diamond', icon: <Diamond className="h-12 w-12" /> },
];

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

const SHAPES_WITH_TEXT_INSIDE = ['circle', 'square', 'shield', 'diamond', 'heart'];

export function Questionnaire({ onBack, onFinish }: { onBack: () => void; onFinish: () => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() => {
    if (typeof window === 'undefined') {
        return 0;
    }
    const savedPosition = localStorage.getItem(QUESTIONNAIRE_POSITION_KEY);
    return savedPosition ? parseInt(savedPosition, 10) : 0;
  });
  const { data, updateField, isInitialized } = useLeanCanvasStore();
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const { toast } = useToast();
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const currentQuestion = questions[currentQuestionIndex];
  
  useEffect(() => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(QUESTIONNAIRE_POSITION_KEY, currentQuestionIndex.toString());
      }
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (isInitialized) {
      const initialAnswers: Record<string, any> = {};
      questions.forEach(q => {
        if (q.key === 'company_name') {
            initialAnswers[q.key] = {
                name: data.company_name || '',
                shape: data.logo_shape || 'circle',
                textInside: data.logo_text_inside ? JSON.parse(data.logo_text_inside) : false,
            };
        } else if (q.key === 'competitors') {
            let analysis = null;
            let notes = data.competitor_notes || '';
            if (data.competitors) {
                try {
                    analysis = JSON.parse(data.competitors);
                } catch (e) {
                    // If parsing fails, assume old string format and move it to notes
                    notes = data.competitors;
                    analysis = null; // Ensure analysis is null if parsing fails
                }
            }
            initialAnswers[q.key] = {
                analysis: analysis,
                notes: notes,
                geographic_region: data.geographic_region || '',
            };
        } else if (q.key === 'startup_capital') {
            initialAnswers[q.key] = {
                analysis: data.startup_capital ? JSON.parse(data.startup_capital) : null,
                geographic_region: data.geographic_region || '',
            }
        }
        else {
            const storedValue = data[q.key as keyof typeof data];
            if (storedValue) {
                try {
                    initialAnswers[q.key] = JSON.parse(storedValue);
                } catch (e) {
                    initialAnswers[q.key] = storedValue;
                }
            }
        }
      });
      setAnswers(initialAnswers);
    }
  }, [isInitialized, data]);
  
  const getExistingAnswers = (excludeKey: string) => {
    return Object.entries(answers)
        .filter(([key, value]) => value && key !== excludeKey)
        .map(([key, value]) => `${questions.find(q => q.key === key)?.title}: ${typeof value === 'string' ? value : JSON.stringify(value)}`)
        .join('\n');
  }

  const handleAnswerChange = (key: string, value: any) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };
  
  const saveAnswer = (key: string, value: any) => {
    if (key === 'uniqueValueProposition' && typeof value === 'object' && value !== null) {
        const fullPitch = `For ${value.target || '[target customer]'} who ${value.need || '[statement of need]'}, the ${answers['company_name']?.name || '[product name]'} is a ${value.category || '[product category]'} that ${value.benefit || '[statement of key benefit]'}. Unlike ${value.competitor || '[competitor]'}, our product ${value.differentiator || '[key differentiator]'}.`;
        updateField('uniqueValueProposition', fullPitch);
    } else if (key === 'company_name' && typeof value === 'object' && value !== null) {
      updateField('company_name', value.name);
      updateField('logo_shape', value.shape);
      updateField('logo_text_inside', JSON.stringify(value.textInside));
    } else if (key === 'competitors' && typeof value === 'object' && value !== null) {
        updateField('competitors', JSON.stringify(value.analysis));
        updateField('competitor_notes', value.notes);
        updateField('geographic_region', value.geographic_region);
    } else if (key === 'startup_capital' && typeof value === 'object' && value !== null) {
        updateField('startup_capital', JSON.stringify(value.analysis));
        updateField('geographic_region', value.geographic_region);
    } else {
      const valueToStore = typeof value === 'string' ? value : JSON.stringify(value);
      updateField(key as any, valueToStore);
    }
  };

  useEffect(() => {
    if (currentQuestion.key === 'uniqueValueProposition' && isInitialized) {
      const pitchValue = answers['uniqueValueProposition'] || {};
      // Only run if the AI-generated fields are empty.
      if (!pitchValue.need && !pitchValue.benefit && !pitchValue.differentiator) {
        
        const fetchUvpSuggestions = async () => {
          setLoadingStates(prev => ({ ...prev, uniqueValueProposition: true }));
          try {
            const existingAnswers = getExistingAnswers('uniqueValueProposition');
            const result = await generateUvpSuggestionsAction({ existingAnswers });

            if (result.success && result.data) {
              const currentPitch = answers['uniqueValueProposition'] || {};
              const newPitch = {
                ...currentPitch,
                need: result.data.statementOfNeed,
                benefit: result.data.keyBenefit,
                differentiator: result.data.keyDifferentiator,
              };
              handleAnswerChange('uniqueValueProposition', newPitch);
              saveAnswer('uniqueValueProposition', newPitch);
              toast({ title: "Launch Bestie drafted your UVP!" });
            } else {
              throw new Error(result.error || 'Failed to get UVP suggestions.');
            }
          } catch (error: any) {
            toast({
              title: 'AI Action Failed',
              description: error.message,
              variant: 'destructive',
            });
          } finally {
            setLoadingStates(prev => ({ ...prev, uniqueValueProposition: false }));
          }
        };

        fetchUvpSuggestions();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, isInitialized, answers, toast, getExistingAnswers]);
  
  const nextQuestion = () => {
    const currentQuestion = questions[currentQuestionIndex];
    saveAnswer(currentQuestion.key, answers[currentQuestion.key]);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onFinish();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      const currentQuestion = questions[currentQuestionIndex];
      saveAnswer(currentQuestion.key, answers[currentQuestion.key]);
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else {
        onBack();
    }
  };

  const handleAIAction = async (field: string, action: 'refine' | 'research' | 'analyzeCosts' | 'researchCompetitors' | 'refineSolution') => {
    const stateKey = field;
    setLoadingStates(prev => ({ ...prev, [stateKey]: true }));
    const currentAnswer = answers[stateKey as keyof typeof answers];

    try {
      let result;
      const existingAnswers = getExistingAnswers(stateKey);

      if (action === 'refine' && stateKey === 'customerSegments') {
        const personaDescription = typeof currentAnswer === 'object' ? currentAnswer.description : currentAnswer;

        result = await refinePersonaAction({
          customerPersona: personaDescription,
          existingAnswers,
        });

        if (result.success && result.data?.refinedPersona) {
          const refinedAnswer = {
            ...(typeof currentAnswer === 'object' ? currentAnswer : {}),
            description: result.data.refinedPersona
          };
          handleAnswerChange('customerSegments', refinedAnswer);
          toast({ title: "Launch Bestie refined your persona!" });
        } else {
          throw new Error(result.error || 'Failed to get a response from the AI.');
        }

      } else if (action === 'research' && (stateKey === 'costStructure' || stateKey === 'revenueStreams')) {
        if (!currentAnswer) {
            toast({ title: "Please enter a cost or revenue item to research.", variant: 'destructive' });
            setLoadingStates(prev => ({ ...prev, [stateKey]: false }));
            return;
        }
        result = await researchMarketRateAction({
            businessExpense: currentAnswer
        });

        if (result.success && result.data?.marketRateEstimate) {
            const updatedValue = `${currentAnswer}\n\n**Market Rate Research:**\n${result.data.marketRateEstimate}`;
            handleAnswerChange(stateKey, updatedValue);
            toast({ title: 'Launch Bestie finished the research!' });
        } else {
            throw new Error(result.error || 'Failed to get a response from the AI.');
        }
      } else if (action === 'analyzeCosts' && stateKey === 'startup_capital') {
          result = await analyzeStartupCostsAction({ 
              businessInfo: existingAnswers,
              geographicRegion: currentAnswer.geographic_region,
          });
          if (result.success && result.data) {
              handleAnswerChange(stateKey, {...currentAnswer, analysis: result.data});
              toast({ title: "Startup cost analysis complete!" });
          } else {
              throw new Error(result.error || 'Failed to analyze startup costs.');
          }
      } else if (action === 'researchCompetitors' && stateKey === 'competitors') {
          result = await researchCompetitorsAction({ 
              businessInfo: existingAnswers,
              geographicRegion: currentAnswer.geographic_region
          });
          if (result.success && result.data) {
              handleAnswerChange(stateKey, {...currentAnswer, analysis: result.data});
              toast({ title: "Competitor research complete!" });
          } else {
              throw new Error(result.error || 'Failed to research competitors.');
          }
      } else if (action === 'refineSolution' && stateKey === 'solution') {
          if (!currentAnswer) {
              toast({ title: "Please enter a solution to refine.", variant: 'destructive' });
              setLoadingStates(prev => ({ ...prev, [stateKey]: false }));
              return;
          }
          result = await refineSolutionAction({
              solution: currentAnswer,
              existingAnswers,
          });

          if (result.success && result.data?.refinedSolution) {
              handleAnswerChange('solution', result.data.refinedSolution);
              toast({ title: "Solution refined successfully!" });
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
      setLoadingStates(prev => ({ ...prev, [stateKey as string]: false }));
    }
  };

  const renderQuestion = (question: typeof questions[0]) => {
    const { key, type, title, description, options } = question;
    let value = answers[key] || {};

    if (key === 'uniqueValueProposition') {
      const customerPersona = answers['customerSegments'] || {};
      const problem = answers['problem'] || {};
      const competitors = answers['competitors'] || {};

      const currentPitchValue = answers[key] || {};
      
      const updatedValue = {
          target: currentPitchValue.target || customerPersona.name || '',
          need: currentPitchValue.need || '', 
          category: currentPitchValue.category || problem.type || '',
          benefit: currentPitchValue.benefit || '', 
          competitor: currentPitchValue.competitor || competitors.analysis?.competitors?.[0]?.name || '',
          differentiator: currentPitchValue.differentiator || '',
      };
      
      if (JSON.stringify(updatedValue) !== JSON.stringify(currentPitchValue)) {
        value = updatedValue;
        handleAnswerChange(key, value);
      }
    }

    switch (type) {
      case 'logo-builder':
          const companyValue = answers[key] || { name: '', shape: 'circle', textInside: false };
          const handleCompanyValueChange = (field: string, fieldValue: any) => {
            const newValue = { ...companyValue, [field]: fieldValue };
            if(field === 'textInside' && fieldValue === true){
                if(!SHAPES_WITH_TEXT_INSIDE.includes(newValue.shape)){
                    newValue.shape = 'circle';
                }
            }
            handleAnswerChange(key, newValue);
            saveAnswer(key, newValue);
          };

          const availableSymbols = companyValue.textInside
            ? [...SHAPES.filter(s => SHAPES_WITH_TEXT_INSIDE.includes(s.id)), ...ICONS.filter(i => SHAPES_WITH_TEXT_INSIDE.includes(i.id))]
            : [...SHAPES, ...ICONS];

          const SelectedIcon = [...SHAPES, ...ICONS].find(s => s.id === companyValue.shape)?.icon;

          return (
            <div className="space-y-6">
              <Input
                value={companyValue.name || ''}
                onChange={e => handleCompanyValueChange('name', e.target.value)}
                placeholder="Enter your company name"
              />
              <div className="space-y-4">
                <Label className="font-semibold">Choose Your Symbol</Label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {availableSymbols.map(symbol => (
                    <button
                      key={symbol.id}
                      onClick={() => handleCompanyValueChange('shape', symbol.id)}
                      className={cn(
                        "flex justify-center items-center p-3 border-2 rounded-lg transition-colors aspect-square",
                        companyValue.shape === symbol.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary'
                      )}
                    >
                      <div className="h-6 w-6 text-foreground">
                        {React.cloneElement(symbol.icon, { className: 'h-full w-full' })}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="text-inside-switch"
                        checked={companyValue.textInside}
                        onCheckedChange={(checked) => handleCompanyValueChange('textInside', checked)}
                    />
                    <Label htmlFor="text-inside-switch">Place text inside symbol</Label>
                </div>
              <div>
                <Label className="font-semibold">Logo Preview</Label>
                <div className="bg-muted rounded-lg p-8 flex flex-col justify-center items-center h-48 border border-dashed mt-2">
                   <div className={cn(
                       "relative w-24 h-24 flex items-center justify-center text-foreground",
                       !companyValue.textInside && "mb-2"
                   )}>
                    {SelectedIcon && React.cloneElement(SelectedIcon, { className: 'h-full w-full' })}
                    {companyValue.textInside && (
                        <span className="absolute text-sm font-bold text-foreground font-sans text-center break-words max-w-full px-2">
                            {companyValue.name || 'Your Co.'}
                        </span>
                    )}
                   </div>
                   {!companyValue.textInside && (
                        <span className="text-xl font-bold text-foreground font-sans text-center break-words">
                            {companyValue.name || 'Your Co.'}
                        </span>
                   )}
                </div>
              </div>
            </div>
          );
      case 'text-input':
        return (
          <Input value={answers[key] || ''} onChange={e => handleAnswerChange(key, e.target.value)} placeholder={description} />
        );
      
      case 'textarea':
        return <Textarea value={answers[key] || ''} onChange={e => handleAnswerChange(key, e.target.value)} placeholder={description} rows={6} />;

      case 'ai_competitor_analysis': {
            const competitorValue = answers[key] || { analysis: null, notes: '', geographic_region: '' };
            const handleCompetitorChange = (field: string, fieldValue: string) => {
                const newValue = { ...competitorValue, [field]: fieldValue };
                handleAnswerChange(key, newValue);
                saveAnswer(key, newValue);
            };
            return (
                <div className="space-y-4">
                    <Input 
                        value={competitorValue.geographic_region || ''} 
                        onChange={e => handleCompetitorChange('geographic_region', e.target.value)} 
                        placeholder="Geographic region (e.g. 'global', 'USA', 'San Francisco')" 
                    />
                    <Button 
                        className="w-full"
                        onClick={() => handleAIAction('competitors', 'researchCompetitors')}
                        disabled={loadingStates[key]}
                    >
                        {loadingStates[key] ? <Loader2 className="animate-spin" /> : <Wand2 />}
                        {competitorValue.analysis ? 'Re-analyze Competitors' : 'Analyze Competitors'}
                    </Button>
                    {competitorValue.analysis && (
                        <div className="space-y-6 mt-4">
                            <h3 className="font-semibold text-lg mb-2">Competitor Analysis</h3>
                            <Accordion type="single" collapsible className="w-full">
                                {competitorValue.analysis.competitors?.map((c: any, index: number) => (
                                    <AccordionItem value={`competitor-${index}`} key={`competitor-${index}`}>
                                        <AccordionTrigger>{c.name}</AccordionTrigger>
                                        <AccordionContent className="space-y-4">
                                            <p>{c.description}</p>
                                            <div>
                                                <h4 className="font-semibold">Strengths</h4>
                                                <ul className="list-disc list-inside mt-1">
                                                    {c.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Weaknesses</h4>
                                                <ul className="list-disc list-inside mt-1">
                                                    {c.weaknesses?.map((w: string, i: number) => <li key={i}>{w}</li>)}
                                                </ul>
                                            </div>
                                             <div>
                                                <h4 className="font-semibold">Advertising Platforms</h4>
                                                <ul className="list-disc list-inside mt-1">
                                                    {c.advertisingPlatforms?.map((p: string, i: number) => <li key={i}>{p}</li>)}
                                                </ul>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    )}
                     <Textarea 
                        value={competitorValue.notes || ''} 
                        onChange={e => handleCompetitorChange('notes', e.target.value)} 
                        placeholder="Add your own notes about competitors here." 
                        rows={4}
                    />
                </div>
            );
        }

      case 'radio-and-checkboxes':
        return (
          <div className="space-y-6">
            <div>
              <Label className="font-semibold">Product or Service?</Label>
              <RadioGroup value={value?.type} onValueChange={v => handleAnswerChange(key, { ...value, type: v })} className="mt-2">
                {options.type.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={`${key}-${opt}`} />
                    <Label htmlFor={`${key}-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
            <div>
              <Label className="font-semibold">Personal Motivations</Label>
              <div className="mt-2 space-y-2">
                {options.personalMotivations.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${key}-motivation-${opt}`}
                      checked={value?.personalMotivations?.includes(opt)}
                      onCheckedChange={checked => {
                        const newMotivations = checked ? [...(value?.personalMotivations || []), opt] : (value?.personalMotivations || []).filter((m: string) => m !== opt);
                        handleAnswerChange(key, { ...value, personalMotivations: newMotivations });
                      }}
                    />
                    <Label htmlFor={`${key}-motivation-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </div>
            </div>
             <div>
              <Label className="font-semibold">Differentiators</Label>
              <div className="mt-2 space-y-2">
                {options.productDifferentiators.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${key}-differentiator-${opt}`}
                      checked={value?.productDifferentiators?.includes(opt)}
                      onCheckedChange={checked => {
                        const newDifferentiators = checked ? [...(value?.productDifferentiators || []), opt] : (value?.productDifferentiators || []).filter((m: string) => m !== opt);
                        handleAnswerChange(key, { ...value, productDifferentiators: newDifferentiators });
                      }}
                    />
                    <Label htmlFor={`${key}-differentiator-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label className="font-semibold">Founder Prep</Label>
              <div className="mt-2 space-y-2">
                {options.special.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${key}-special-${opt}`}
                      checked={value?.special?.includes(opt)}
                      onCheckedChange={checked => {
                        const newSpecial = checked ? [...(value?.special || []), opt] : (value?.special || []).filter((m: string) => m !== opt);
                        handleAnswerChange(key, { ...value, special: newSpecial });
                      }}
                    />
                    <Label htmlFor={`${key}-special-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

    case 'persona-and-channels':
        const personaValue = value || {};
        const handlePersonaChange = (field: string, fieldValue: any) => {
            handleAnswerChange(key, { ...personaValue, [field]: fieldValue });
        };
        const handleMultiSelect = (field: string, option: string, checked: boolean | 'indeterminate') => {
             const currentValues = personaValue[field] || [];
             const newValues = checked ? [...currentValues, option] : currentValues.filter((v: string) => v !== option);
             handlePersonaChange(field, newValues);
        };
        const handleSingleSelect = (field: string, selectedValue: string) => {
          handlePersonaChange(field, selectedValue);
        };

        const singleSelectFields = ['Who will use your product or service?', 'lifeStage', 'lifestyle', 'values', 'disposableIncome'];

        return (
            <div className="space-y-6">
                <Input placeholder={options.personaName} value={personaValue.name || ''} onChange={e => handlePersonaChange('name', e.target.value)} />
                <Textarea placeholder="Describe your persona in a few sentences." value={personaValue.description || ''} onChange={e => handlePersonaChange('description', e.target.value)} />
                {Object.entries(options).filter(([k]) => k !== 'personaName').map(([k, opts]: [string, any]) => (
                    <div key={k}>
                        <Label className="font-semibold capitalize">{k.replace(/([A-Z])/g, ' $1')}</Label>
                        {singleSelectFields.includes(k) ? (
                            <RadioGroup value={personaValue[k]} onValueChange={val => handleSingleSelect(k, val)} className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {opts.map((opt: string) => (
                                   <div key={opt} className="flex items-center space-x-2">
                                     <RadioGroupItem value={opt} id={`${key}-${k}-${opt}`} />
                                     <Label htmlFor={`${key}-${k}-${opt}`}>{opt}</Label>
                                   </div>
                                ))}
                            </RadioGroup>
                        ) : (
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {opts.map((opt: string) => (
                               <div key={opt} className="flex items-center space-x-2">
                                 <Checkbox id={`${key}-${k}-${opt}`} checked={(personaValue[k] || []).includes(opt)} onCheckedChange={checked => handleMultiSelect(k, opt, checked)} />
                                 <Label htmlFor={`${key}-${k}-${opt}`}>{opt}</Label>
                               </div>
                            ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );

      case 'elevator-pitch':
        const pitchValue = value;
        const handlePitchChange = (field: string, fieldValue: string) => {
          const newPitch = { ...pitchValue, [field]: fieldValue };
          handleAnswerChange(key, newPitch);
          saveAnswer(key, newPitch);
        };
        return (
          <div className="space-y-4 text-base">
            <div className="flex flex-wrap items-baseline gap-x-2">
              For
              <Input
                className="w-auto flex-1"
                placeholder="target customer"
                value={pitchValue.target || ''}
                onChange={(e) => handlePitchChange('target', e.target.value)}
              />
              who
            </div>
            <Textarea
                placeholder="statement of need or opportunity"
                value={pitchValue.need || ''}
                onChange={(e) => handlePitchChange('need', e.target.value)}
            />
            <div className="flex flex-wrap items-baseline gap-x-2">
                the <span className="font-semibold">{answers['company_name']?.name || '[Your Company]'}</span> is a
                <Input
                    className="w-auto flex-1"
                    placeholder="product category"
                    value={pitchValue.category || ''}
                    onChange={(e) => handlePitchChange('category', e.target.value)}
                />
            </div>
            <div>
              that
              <Textarea
                  placeholder="statement of key benefit"
                  value={pitchValue.benefit || ''}
                  onChange={(e) => handlePitchChange('benefit', e.target.value)}
                  className="mt-1"
              />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2">
              Unlike
              <Input
                className="w-auto flex-1"
                placeholder="competitor"
                value={pitchValue.competitor || ''}
                onChange={(e) => handlePitchChange('competitor', e.target.value)}
              />,
            </div>
            <div>
              our product
              <Textarea
                placeholder="key differentiator"
                value={pitchValue.differentiator || ''}
                onChange={(e) => handlePitchChange('differentiator', e.target.value)}
                className="mt-1"
              />.
            </div>
          </div>
        );

    case 'ai-analysis':
        const analysisValue = answers[key] || { analysis: null, geographic_region: '' };
        const handleAnalysisChange = (field: string, fieldValue: string) => {
            const newValue = { ...analysisValue, [field]: fieldValue };
            handleAnswerChange(key, newValue);
            saveAnswer(key, newValue);
        };
        return (
            <div className="space-y-4">
                 <Input 
                    value={analysisValue.geographic_region || ''} 
                    onChange={e => handleAnalysisChange('geographic_region', e.target.value)} 
                    placeholder="Geographic region (e.g. 'global', 'USA', 'San Francisco')" 
                />
                <Button 
                    className="w-full"
                    onClick={() => handleAIAction(key as any, 'analyzeCosts')}
                    disabled={loadingStates[key]}
                >
                    {loadingStates[key] ? <Loader2 className="animate-spin" /> : <Wand2 />}
                    {analysisValue.analysis ? 'Re-analyze Startup Costs' : 'Analyze Startup Costs'}
                </Button>
                {analysisValue.analysis && (
                    <div className="space-y-6 mt-4">
                        <div>
                            <h3 className="font-semibold text-lg mb-2">One-Time Costs</h3>
                            <Accordion type="single" collapsible className="w-full">
                                {analysisValue.analysis.oneTimeCosts?.map((cost: any, index: number) => (
                                    <AccordionItem value={`one-time-${index}`} key={`one-time-${index}`}>
                                        <AccordionTrigger>{cost.item} - <span className="font-bold ml-2">{cost.estimate}</span></AccordionTrigger>
                                        <AccordionContent>{cost.rationale}</AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg mb-2">Monthly Recurring Costs</h3>
                             <Accordion type="single" collapsible className="w-full">
                                {analysisValue.analysis.monthlyRecurringCosts?.map((cost: any, index: number) => (
                                    <AccordionItem value={`recurring-${index}`} key={`recurring-${index}`}>
                                        <AccordionTrigger>{cost.item} - <span className="font-bold ml-2">{cost.estimate}</span></AccordionTrigger>
                                        <AccordionContent>{cost.rationale}</AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    </div>
                )}
            </div>
        );


      case 'metrics-and-success':
        return (
          <div className="space-y-6">
            <div>
              <Label className="font-semibold">Key Metrics</Label>
              <div className="mt-2 space-y-2">
                {options.keyMetrics.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${key}-metric-${opt}`}
                      checked={value?.keyMetrics?.includes(opt)}
                      onCheckedChange={checked => {
                        const newMetrics = checked ? [...(value?.keyMetrics || []), opt] : (value?.keyMetrics || []).filter((m: string) => m !== opt);
                        handleAnswerChange(key, { ...value, keyMetrics: newMetrics });
                      }}
                    />
                    <Label htmlFor={`${key}-metric-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label className="font-semibold">What does success look like in one year?</Label>
              <div className="mt-2 space-y-2">
                {options.successLookLike.map((opt: string) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${key}-success-${opt}`}
                      checked={value?.successLookLike?.includes(opt)}
                      onCheckedChange={checked => {
                        const newSuccess = checked ? [...(value?.successLookLike || []), opt] : (value?.successLookLike || []).filter((m: string) => m !== opt);
                        handleAnswerChange(key, { ...value, successLookLike: newSuccess });
                      }}
                    />
                    <Label htmlFor={`${key}-success-${opt}`}>{opt}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return <p>Question type not implemented yet.</p>;
    }
  };

  const renderAIHelper = (question: typeof questions[0]) => {
    const { key } = question;
    const isLoading = loadingStates[key] || loadingStates['uniqueValueProposition'];

    if (key === 'company_name') {
      return (
        <p className="text-sm text-muted-foreground text-center">
            Pick a shape and enter your company name to see a logo preview.
        </p>
      );
    }

    if (key === 'customerSegments') {
      return (
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => handleAIAction('customerSegments', 'refine')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
          Refine Persona
        </Button>
      );
    }
    
    if (key === 'uniqueValueProposition') {
        return (
            <div className="text-center">
                {isLoading ? (
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin" />
                        <p className="text-sm text-muted-foreground">Bestie is drafting your UVP...</p>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Your Launch Bestie will suggest a draft for your value proposition based on your previous answers.
                    </p>
                )}
            </div>
        );
    }

    if (key === 'solution') {
      return (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => handleAIAction('solution', 'refineSolution')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
          Refine with Bestie
        </Button>
      );
    }
    
    if (key === 'costStructure' || key === 'revenueStreams') {
      return (
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => handleAIAction(key as any, 'research')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
          Research Rates
        </Button>
      );
    }

    if (key === 'competitors') {
      return (
        <p className="text-sm text-muted-foreground text-center">
            Let Launch Bestie analyze your competition to find their strengths, weaknesses, and marketing channels.
        </p>
      );
    }

    if (key === 'startup_capital') {
      return (
          <p className="text-sm text-muted-foreground text-center">
              Let Launch Bestie do the heavy lifting by analyzing your business plan to estimate startup costs.
          </p>
      );
    }

    return (
        <p className="text-sm text-muted-foreground text-center">
            Launch Bestie is thinking... Ask a question on another step!
        </p>
    );
  };

  if (!isInitialized) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="container mx-auto max-w-4xl p-4 md:p-8">
      <header className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <button onClick={prevQuestion} className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
            </button>
            <div className="w-full bg-muted rounded-full h-1.5 ">
                <div className="bg-primary h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
          <div className="w-56">
            <QuestionnaireTimer isPaused={false} />
          </div>
        </div>
        <h1 className="text-3xl font-bold font-headline text-accent">{`Step ${currentQuestionIndex + 1} of ${questions.length}`}</h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                <CardTitle>{currentQuestion.title}</CardTitle>
                <CardDescription>{currentQuestion.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderQuestion(currentQuestion)}
                </CardContent>
            </Card>

            <div className="mt-8 flex justify-between items-center">
                <Button variant="ghost" onClick={prevQuestion}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                </Button>
                <Button onClick={nextQuestion}>
                    {currentQuestionIndex === questions.length - 1 ? 'Finish & View Canvas' : 'Next Step'}
                    <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
            </div>
        </div>

        <aside className="space-y-6">
            <Card className="bg-card">
              <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                      <Wand2 className="h-5 w-5 text-primary" />
                      Launch Bestie
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                      Stuck? Your Launch Bestie is here to help you refine your ideas.
                  </p>
                  {renderAIHelper(currentQuestion)}
              </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
