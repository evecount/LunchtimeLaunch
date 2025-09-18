'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { LeanCanvas } from '@/components/lean-canvas';
import { Mail } from 'lucide-react';

// Data for the questionnaire
const questions = [
    { key: 'company_name', title: '1. Company Name', description: 'What is the name of your company?', type: 'text-input' },
    { key: 'founder_name', title: '2. Founder Name', description: 'What is the name of the founder?', type: 'text-input' },
    {
        key: 'problem',
        title: '3. Product & Problem',
        description: 'Is your offering a product or a service? And what is your personal motivation for starting this business? You can also check the boxes below to add notes about your preparation for starting a business.',
        type: 'radio-and-checkboxes',
        options: {
            type: ['Product', 'Service'],
            personalMotivations: ['I want to earn extra money', 'It\'s a passive income model', 'It\'s a way to quit my job', 'I want to be my own boss and have more flexibility', 'I enjoy it', 'I have been thinking about it for a while'],
            productDifferentiators: ['Time-saving', 'Cost-saving', 'Eco-friendly', 'Health-focused', 'Unique quality', 'Community-building'],
            special: ['Have you done in-depth market research?', 'Have you considered questions a VC would ask?', 'Have you considered how much funding you would need?']
        }
    },
    {
        key: 'customer_segments',
        title: '4. Customer Segments & Persona',
        description: 'Who is your ideal customer? Define their persona and where they get their information.',
        type: 'persona-and-channels',
        options: {
            personaName: 'Give your persona a name (e.g., "Eco-Conscious Emily" or "Busy Mom Maria")',
            age: ['18-25 (Gen Z)', '26-40 (Millennials)', '41-55 (Gen X)', '56+ (Baby Boomers)'],
            lifeStage: ['New Parents', 'Busy Professionals', 'Empty Nesters', 'Retirees'],
            lifestyle: ['Health-Conscious', 'Eco-Friendly', 'Budget-Conscious', 'Organized'],
            values: ['Family-Oriented', 'Community-Minded', 'Career-Driven', 'Environmentally-Conscious'],
            motivations: ['To save time on chores', 'To create a healthier home', 'To save money in the long run', 'To find a community'],
            contentChannels: ['Social Media (e.g., Instagram, TikTok)', 'Podcasts', 'YouTube', 'Blogs/Newsletters', 'Online Communities (e.g., Reddit, Facebook Groups)', 'Traditional Media (e.g., TV, magazines)', 'Events/Webinars']
        }
    },
    {
        key: 'unique_value_proposition',
        title: '5. Unique Value Proposition',
        description: 'Complete the following elevator pitch to define your unique value proposition.',
        type: 'elevator-pitch'
    },
    { key: 'solution', title: '6. Solution', description: 'How do you plan to solve the problems you identified? What products or services do you offer?', type: 'textarea' },
    {
        key: 'startup_capital',
        title: '7. Startup Capital',
        description: 'Fill out this template to outline your startup costs. Consider both one-time and monthly expenses.',
        type: 'template-input',
        template: {
            'Initial One-Time Costs': [
                'Legal & Registration',
                'Equipment & Technology',
                'Initial Marketing & Branding'
            ],
            'Monthly Recurring Costs': [
                'Rent & Utilities',
                'Payroll',
                'Operational Costs',
                'Marketing'
            ]
        }
    },
    { key: 'cost_of_sale', title: '8. Cost of Sale', description: 'For each product or service you sell, what is the direct cost associated with that sale?', type: 'textarea' },
    { key: 'profit_per_unit', title: '9. Profitability per Unit', description: 'Based on your revenue and cost, what is your expected profit per unit sold or service rendered? This is your key to long-term profitability.', type: 'textarea' },
    { key: 'channels', title: '10. Channels', description: 'How will you reach your customers? (e.g., social media, personal connections, events).', type: 'textarea' },
    { key: 'revenue_streams', title: '11. Revenue Streams', description: 'How will your business make money? (e.g., commissions, product sales, overrides).', type: 'textarea' },
    { key: 'cost_structure', title: '12. Cost Structure', description: 'What are your main costs? (e.g., product inventory, marketing, tools).', type: 'textarea' },
    {
        key: 'key_metrics',
        title: '13. Key Metrics & Success',
        description: 'What are the key numbers that will tell you how your business is doing? And what does success look like for you in one year?',
        type: 'metrics-and-success',
        options: {
            keyMetrics: ['Customer Acquisition Cost (CAC)', 'Customer Lifetime Value (CLV)', 'Monthly Recurring Revenue (MRR)', 'Churn Rate', 'Conversion Rate'],
            successLookLike: ['Financial stability', 'A strong, engaged community', 'Recognition as a market leader', 'Personal fulfillment and work-life balance']
        }
    },
    { key: 'unfair_advantage', title: '14. Unfair Advantage', description: 'What do you have that your competitors can\'t easily buy or copy?', type: 'textarea' },
];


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
    // This will be the questionnaire component
    return <div>Questionnaire coming soon! <Button onClick={() => setCurrentView('welcome')}>Back</Button></div>;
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
