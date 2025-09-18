'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { LeanCanvas } from '@/components/lean-canvas';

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
    { key: 'key_metrics', title: '13. Key Metrics', description: 'How will you measure success? What are the key activities you will track?', type: 'textarea' },
    { key: 'unfair_advantage', title: '14. Unfair Advantage', description: 'What is something you have that cannot be easily copied or bought? (e.g., personal network, deep expertise).', type: 'textarea' }
];

// Helper to format the generated plan from markdown-like syntax to HTML
const basicMarkdownToHtml = (text: string) => {
    return text
        .replace(/^#\s(.+)$/gm, '<h1 class="text-3xl font-bold my-4">$1</h1>')
        .replace(/^##\s(.+)$/gm, '<h2 class="text-2xl font-bold my-3">$1</h2>')
        .replace(/^###\s(.+)$/gm, '<h3 class="text-xl font-bold my-2">$1</h3>')
        .replace(/\n---\n/g, '<hr class="my-6">')
        .replace(/`([^`]+)`/g, '<code class="bg-gray-200 p-1 rounded">$1</code>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br />');
};

const BusinessPlanGenerator = () => {
    const [screen, setScreen] = useState('welcome'); // welcome, quiz, plan, canvas
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<any>({});
    const [timeRemaining, setTimeRemaining] = useState(50 * 60);
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [showLeadMagnet, setShowLeadMagnet] = useState(false);
    const [showLeadForm, setShowLeadForm] = useState(false);
    const [showMessage, setShowMessage] = useState({ show: false, title: '', message: '' });
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isTimerActive) {
            timerRef.current = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current!);
                        setShowMessage({ show: true, title: "Time's up!", message: "Your pitch has concluded. You can still review your plan, but you will not be able to continue the questionnaire." });
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isTimerActive]);

    const startQuiz = () => {
        setIsTimerActive(true);
        setScreen('quiz');
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const handleAnswerChange = (key: string, value: any) => {
        setAnswers((prev: any) => ({ ...prev, [key]: value }));
    };

    const handleMultiCheckboxChange = (key: string, category: string, value: string, checked: boolean) => {
        const currentAnswers = answers[key]?.[category] || [];
        const newAnswers = checked
            ? [...currentAnswers, value]
            : currentAnswers.filter((v: string) => v !== value);
        handleAnswerChange(key, { ...answers[key], [category]: newAnswers });
    };
    
    const saveAndNext = () => {
        if (currentQuestionIndex === 6) { // After 'Startup Capital'
            setShowLeadMagnet(true);
        } else if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };
    
    const goBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const generatePlan = () => {
        setScreen('plan');
        setIsTimerActive(false);
    };

    const startOver = () => {
        setAnswers({});
        setCurrentQuestionIndex(0);
        setTimeRemaining(50 * 60);
        setIsTimerActive(false);
        setScreen('welcome');
    };

    const renderQuestion = () => {
        const q = questions[currentQuestionIndex];
        const commonInputClass = "w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-colors duration-200";

        switch (q.type) {
            case 'text-input':
                return <Input id={q.key} type="text" placeholder={`e.g., ${q.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`} className={commonInputClass} value={answers[q.key] || ''} onChange={(e) => handleAnswerChange(q.key, e.target.value)} />;
            case 'textarea':
                return <Textarea id={q.key} rows={8} className={commonInputClass} value={answers[q.key] || ''} onChange={(e) => handleAnswerChange(q.key, e.target.value)} />;
            case 'radio-and-checkboxes':
                return (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">What is your offering?</h3>
                            <RadioGroup value={answers[q.key]?.type} onValueChange={(value) => handleAnswerChange(q.key, { ...answers[q.key], type: value })}>
                                {q.options.type.map(option => (
                                    <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <RadioGroupItem value={option} id={`${q.key}-${option}`} />
                                        <Label htmlFor={`${q.key}-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">What is your personal motivation?</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {q.options.personalMotivations.map(option => (
                                    <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <Checkbox id={`${q.key}-pm-${option}`} checked={answers[q.key]?.personalMotivations?.includes(option)} onCheckedChange={(checked) => handleMultiCheckboxChange(q.key, 'personalMotivations', option, !!checked)} />
                                        <Label htmlFor={`${q.key}-pm-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">What makes your product unique?</h3>
                             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {q.options.productDifferentiators.map(option => (
                                    <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <Checkbox id={`${q.key}-pd-${option}`} checked={answers[q.key]?.productDifferentiators?.includes(option)} onCheckedChange={(checked) => handleMultiCheckboxChange(q.key, 'productDifferentiators', option, !!checked)} />
                                        <Label htmlFor={`${q.key}-pd-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Special Notes</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {q.options.special.map(option => (
                                     <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <Checkbox id={`${q.key}-sn-${option}`} checked={answers[q.key]?.special?.includes(option)} onCheckedChange={(checked) => handleMultiCheckboxChange(q.key, 'special', option, !!checked)} />
                                        <Label htmlFor={`${q.key}-sn-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-6">
                            <Label className="block text-sm font-medium text-gray-700 mb-1">Any other differentiators?</Label>
                            <Textarea value={answers[q.key]?.custom || ''} onChange={(e) => handleAnswerChange(q.key, { ...answers[q.key], custom: e.target.value })} rows={4} className={commonInputClass} />
                        </div>
                    </div>
                );
            case 'persona-and-channels': {
                const personaName = answers[q.key]?.name || '';
                const characteristics = answers[q.key]?.characteristics || [];
                const contentChannels = answers[q.key]?.contentChannels || [];

                return (
                    <div className="space-y-6">
                        <div className="mb-6">
                            <Label htmlFor="persona-name-input" className="block text-sm font-medium text-gray-700 mb-1">{q.options.personaName}</Label>
                            <Input id="persona-name-input" type="text" placeholder="e.g., Eco-Conscious Emily" className={commonInputClass} value={personaName} onChange={(e) => handleAnswerChange(q.key, { ...answers[q.key], name: e.target.value })} />
                        </div>

                        {Object.entries(q.options).filter(([key]) => !['personaName', 'contentChannels'].includes(key)).map(([category, options]) => (
                            <div key={category}>
                                <h3 className="text-lg font-semibold text-gray-800 capitalize">{category.replace(/([A-Z])/g, ' $1').trim()}</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                                    {(options as string[]).map(option => (
                                        <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                            <Checkbox id={`${q.key}-${category}-${option}`} checked={characteristics.includes(option)} onCheckedChange={(checked) => handleMultiCheckboxChange(q.key, 'characteristics', option, !!checked)} />
                                            <Label htmlFor={`${q.key}-${category}-${option}`}>{option}</Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="space-y-4 mt-8">
                            <h3 className="text-lg font-semibold text-gray-800">Where do they get their information?</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {q.options.contentChannels.map(option => (
                                    <div key={option} className="flex items-center space-x-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <Checkbox id={`${q.key}-cc-${option}`} checked={contentChannels.includes(option)} onCheckedChange={(checked) => handleMultiCheckboxChange(q.key, 'contentChannels', option, !!checked)} />
                                        <Label htmlFor={`${q.key}-cc-${option}`}>{option}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            }
            case 'elevator-pitch':
                const pitchTemplate = [
                    { label: 'For (my target customer)...', key: 'for' },
                    { label: '...who has (this problem)...', key: 'who_has' },
                    { label: '...my company is a (product/service category)...', key: 'my_company' },
                    { label: '...that provides (key benefit/unique value)...', key: 'that_provides' },
                    { label: '...unlike (main competitor)...', key: 'unlike' },
                    { label: '...who (their key weakness).', key: 'who_their_weakness' }
                ];
                return (
                    <div className="space-y-4">
                        {pitchTemplate.map(part => (
                            <div key={part.key} className="space-y-1">
                                <Label className="block text-sm font-semibold text-gray-700">{part.label}</Label>
                                <Input type="text" className={commonInputClass} value={answers[q.key]?.[part.key] || ''} onChange={(e) => handleAnswerChange(q.key, { ...answers[q.key], [part.key]: e.target.value })} />
                            </div>
                        ))}
                    </div>
                );
            case 'template-input':
                return (
                    <div className="space-y-6">
                        {Object.entries(q.template).map(([section, categories]) => (
                            <div key={section} className="space-y-2">
                                <h3 className="text-lg font-semibold text-gray-800">{section}</h3>
                                {categories.map(category => (
                                    <div key={category} className="space-y-2">
                                        <h4 className="text-md font-medium text-gray-700 mt-4">{category}</h4>
                                        {(answers[q.key]?.[category] || ['']).map((item: string, index: number) => (
                                            <div key={index} className="flex items-center space-x-2">
                                                <Input type="text" placeholder="Item name..." className="flex-grow p-2 border border-gray-300 rounded-lg" value={item} 
                                                    onChange={(e) => {
                                                        const newItems = [...(answers[q.key]?.[category] || [''])];
                                                        newItems[index] = e.target.value;
                                                        handleAnswerChange(q.key, {...answers[q.key], [category]: newItems });
                                                    }}/>
                                                {index === (answers[q.key]?.[category] || ['']).length - 1 && (
                                                    <Button type="button" size="icon" className="p-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600" 
                                                        onClick={() => {
                                                             const newItems = [...(answers[q.key]?.[category] || []), ''];
                                                             handleAnswerChange(q.key, {...answers[q.key], [category]: newItems });
                                                        }}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )
                    )}
                    </div>
                );
            default:
                return null;
        }
    };
    
    const generatePlanContent = () => {
        const companyName = answers.company_name || 'My Company';
        const founderName = answers.founder_name || 'The Founder';
        const founderEmail = answers.founder_email || 'founder@example.com';

        const createProblemText = (problemData: any) => {
            if (!problemData || (!problemData.type && !problemData.personalMotivations?.length && !problemData.productDifferentiators?.length && !problemData.custom)) return 'No product or problem specified.';
            let text = `Our offering is a **${problemData.type || 'product or service'}** that addresses a key problem for our customers. `;
            if (problemData.personalMotivations?.length) text += `My personal motivation for starting this business is **${problemData.personalMotivations.join(', ')}**. `;
            if (problemData.productDifferentiators?.length) text += `Our main differentiators include: **${problemData.productDifferentiators.join(', ')}**. `;
            if (problemData.custom) text += `Additionally, my unique value lies in the fact that **${problemData.custom}**.`;
            if (problemData.special?.length) {
                text += '<br><br>---<br><br>';
                if (problemData.special.includes('Have you done in-depth market research?')) text += `**Note on Market Research:** Conducting in-depth market research is essential to truly succeed. This will provide a deeper understanding of the market landscape, identify key competitors, and formalize our expertise.<br><br>`;
                if (problemData.special.includes('Have you considered questions a VC would ask?')) text += `**Note on Investor Preparedness:** A serious business plan must be ready to answer tough questions from potential investors (like a venture capitalist). This includes demonstrating a clear understanding of our total addressable market (TAM), go-to-market strategy, and key financial projections.<br><br>`;
                if (problemData.special.includes('Have you considered how much funding you would need?')) text += `**Note on Funding:** A clear funding strategy is crucial for growth. This plan assumes an initial low-overhead, self-funded model. For future scalability, we will need to formalize a funding plan that outlines startup costs, operating expenses, and a clear timeline for profitability to attract potential investors.<br><br>`;
                text += '---<br><br>';
            }
            return text.trim();
        };

        const createPersonaText = (personaData: any) => {
            if (!personaData || !personaData.characteristics?.length) return 'No specific customer persona was identified.';
            const { name, characteristics, contentChannels } = personaData;
            let text = `**Persona:** ${name || 'Our Ideal Customer'}<br>`;
            const questionOptions = questions[3].options;
            const categories: any = { age: [], lifeStage: [], lifestyle: [], values: [], motivations: [] };
            characteristics.forEach((ans: string) => {
                if (questionOptions.age.includes(ans)) categories.age.push(ans);
                if (questionOptions.lifeStage.includes(ans)) categories.lifeStage.push(ans);
                if (questionOptions.lifestyle.includes(ans)) categories.lifestyle.push(ans);
                if (questionOptions.values.includes(ans)) categories.values.push(ans);
                if (questionOptions.motivations.includes(ans)) categories.motivations.push(ans);
            });
            Object.entries(categories).forEach(([category, values]) => {
                if ((values as string[]).length > 0) text += `**${category.charAt(0).toUpperCase() + category.slice(1)}:** ${(values as string[]).join(', ')}<br>`;
            });
            if (contentChannels?.length) text += `<br>Our target audience gets their information and content from: **${contentChannels.join(', ')}**. This insight is crucial for developing an effective omnichannel marketing strategy.`;
            return text;
        };

        const createUVPText = (uvpData: any) => {
            if (!uvpData) return 'No unique value proposition specified.';
            return `For **${uvpData.for || '[target customer]'}** who has **${uvpData.who_has || '[a problem]'}**, my company, **${companyName}**, is a **${uvpData.my_company || '[product/service category]'}** that provides **${uvpData.that_provides || '[key benefit]'}** unlike **${uvpData.unlike || '[main competitor]'}** who **${uvpData.who_their_weakness || '[their key weakness]'}**.`;
        };
        
        const createStartupCapitalText = (capitalData: any) => {
             if (!capitalData || Object.values(capitalData).every(cat => !(cat as string[]).some(item => item))) return 'No startup costs were specified.';
            let text = '';
            for (const section in capitalData) {
                const items = capitalData[section].filter((item: string) => item);
                if (items.length > 0) {
                    text += `**${section}**<br>`;
                    items.forEach((item: string) => { text += `- ${item}<br>`; });
                    text += '<br>';
                }
            }
            return text || 'No startup costs were specified.';
        };


        const planTemplate = `
# Executive Summary
This business plan outlines the strategy for ${companyName}, an independent distributor founded by ${founderName}. Our mission is to build a thriving, sustainable business by leveraging our unique strengths and focusing on relationship-based growth. This plan details our approach to solving a key problem for our target customers and establishing a clear path to profitability and long-term success.
---
# The Business & The Opportunity
Direct selling provides a flexible and accessible path to entrepreneurship. ${companyName} operates within this model, partnering with a respected brand to deliver high-quality products directly to our customers. We are not just selling products; we are offering a solution to a widespread problem and building a community around shared values. This model allows for low overhead and high scalability, making it an ideal foundation for rapid and sustainable growth.
---
# Page 3: Problem & Solution
### 3. Product & Problem
${createProblemText(answers.problem)}
### 6. Solution
Our business offers a direct solution to this problem by providing:
${answers.solution || 'No solution specified.'}
---
# Page 4: Unique Value Proposition & Brand
### 5. Unique Value Proposition
Our unique value proposition is:
<br>
> **${createUVPText(answers.unique_value_proposition)}**
<br>
This is the core of our business and what differentiates ${companyName} from our competitors. We don’t just sell a product, we sell a specific, tangible benefit that improves our customers’ lives.
---
# Page 5: Customer Segments
### 4. Customer Segments
Our target customer is a highly defined persona with specific needs and values.
<br><br>
${createPersonaText(answers.customer_segments)}
<br>
By deeply understanding this segment, we can tailor our messaging, products, and services to meet their specific needs and build a loyal, long-term customer base.
---
# Page 6: Financial Model & Profitability
### 7. Startup Capital
Our initial startup capital will be used to cover the following costs:
<br>
${createStartupCapitalText(answers.startup_capital)}
<br>
This capital will be used to cover initial costs such as product inventory, marketing materials, and tools.
### 8. Cost of Sale
The direct cost associated with each product or service sold is:
${answers.cost_of_sale || 'No cost of sale specified.'}
<br><br>
Understanding this figure is crucial for managing our margins and ensuring each sale contributes to our overall profitability.
### 9. Profitability Per Unit
Based on your revenue and cost, our profit per unit sold or service rendered is:
${answers.profit_per_unit || 'No profitability per unit specified.'}
<br><br>
This is the key to our long-term financial health and scalability.
---
# Page 7: Channels & Key Metrics
### 10. Channels
We will reach our customers through the following channels:
${answers.channels || 'No channels specified.'}
### 13. Key Metrics
We will measure the success of our business by tracking the following key metrics:
${answers.key_metrics || 'No key metrics specified.'}
These metrics will provide a clear, real-time view of our progress and allow us to make data-driven decisions.
---
# Page 8: Revenue Streams & Cost Structure
### 11. Revenue Streams
Our revenue will be generated from:
${answers.revenue_streams || 'No revenue streams specified.'}
This diversified approach ensures a stable and predictable income flow.
### 12. Cost Structure
Our primary costs will include:
${answers.cost_structure || 'No cost structure specified.'}
By maintaining a lean and efficient cost structure, we maximize our profitability and can reinvest in our growth.
---
# Page 9: Unfair Advantage & Competition
### 14. Unfair Advantage
Our primary unfair advantage is:
${answers.unfair_advantage || 'No unfair advantage specified.'}
This is our secret weapon, a competitive edge that is difficult for others to replicate.
### Competitive Analysis
To effectively position our business, we will perform a thorough competitive analysis. This will involve identifying our direct and indirect competitors and analyzing their strengths, weaknesses, pricing strategies, and marketing approaches. By understanding the competitive landscape, we can refine our unique value proposition and identify underserved segments of the market.
### SWOT Analysis
A comprehensive **SWOT analysis** will be conducted to formally evaluate our internal **Strengths** (e.g., strong network, personal brand, product knowledge) and **Weaknesses** (e.g., limited marketing budget, time constraints). We will also assess external **Opportunities** (e.g., new market trends, emerging technologies) and **Threats** (e.g., new competitors, economic downturns). This strategic framework will guide our decision-making and ensure we are proactive in the market.
---
# Page 10: Appendix & Next Steps
This business plan serves as a living document. We will continually review and update it based on our progress and market feedback. Our next steps include:
* Finalizing our initial marketing materials.
* Beginning outreach to our target customer segments.
* Implementing our chosen key metrics tracking system.
* Actively seeking out a mentor to help guide our business.
* **Founder Contact Information:**
  * **Founder Name:** ${founderName}
  * **Email:** ${founderEmail}
We are confident that by adhering to this plan, we can build a successful and sustainable direct sales business that not only generates income but also creates real value for our customers.
        `;
        return basicMarkdownToHtml(planTemplate);
    };
    

    const handleLeadSubmit = () => {
        const name = (document.getElementById('name-input') as HTMLInputElement)?.value;
        const email = (document.getElementById('email-input') as HTMLInputElement)?.value;
        if (!name || !email) {
            setShowMessage({ show: true, title: "Missing Information", message: "Please enter your name and email to get your personal pitch session." });
            return;
        }
        handleAnswerChange('founder_name', name);
        handleAnswerChange('founder_email', email);
        setShowLeadMagnet(false);
        setShowLeadForm(false);
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };


    return (
        <div className="bg-gray-100 min-h-screen flex items-center justify-center py-12 font-sans">
          {screen === 'canvas' ? (
            <LeanCanvas onBack={() => setScreen('welcome')} />
          ) : (
            <div className="bg-white shadow-xl rounded-2xl p-8 max-w-4xl w-full">
                {screen === 'welcome' && (
                    <div className="space-y-6 text-center">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">The Lunchtime Launch</h1>
                        <p className="text-lg text-gray-700 mb-2">Become a founder in less than an hour.</p>
                        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">Whether you're on your lunch break or ready for launch, this guided workshop helps you build a professional business plan in under an hour. Treat this as a real pitch session: think clearly, be concise, and articulate your vision.</p>
                        <div className="bg-indigo-50 border-l-4 border-indigo-500 rounded-r-xl p-6 mb-8 text-left">
                            <h2 className="text-2xl font-bold text-indigo-700 mb-2">How It Works</h2>
                            <ul className="list-disc list-inside space-y-2 text-indigo-900">
                                <li><strong>Focused Sprint:</strong> You have 50 minutes to answer a series of questions. The timer keeps you on track.</li>
                                <li><strong>Pitch Ready:</strong> Your answers will generate a professional business plan ready for investors.</li>
                                <li><strong>Build Your Foundation:</strong> This is your chance to lay the foundation for your new venture. Make it count!</li>
                            </ul>
                        </div>
                        <div className="flex flex-col items-center justify-center space-y-4 mb-8">
                            <div className="text-gray-500 text-sm uppercase tracking-widest">Time Remaining</div>
                            <div className="text-5xl md:text-6xl font-bold text-indigo-600">{formatTime(timeRemaining)}</div>
                        </div>
                        <Button onClick={startQuiz} className="w-full md:w-auto bg-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-indigo-700 transition-colors transform hover:scale-105" size="lg">Start Building</Button>
                        <p className="text-sm font-semibold text-gray-600 mt-4">Your next chapter starts now.</p>
                        <Button variant="link" onClick={() => setScreen('canvas')} className="mt-4">Advanced user? Go to Lean Canvas</Button>
                    </div>
                )}
                {screen === 'quiz' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center mb-6">
                            <div className="text-gray-500 text-sm uppercase tracking-widest">Time Remaining</div>
                            <div className="text-3xl font-bold text-indigo-600">{formatTime(timeRemaining)}</div>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 text-center">{questions[currentQuestionIndex].title}</h2>
                        <p className="text-gray-500 text-center mb-6">{questions[currentQuestionIndex].description}</p>
                        <div className="w-full">{renderQuestion()}</div>
                        <div className="flex justify-between items-center mt-6">
                            <Button onClick={goBack} variant="outline" className={`px-4 py-2 rounded-full font-semibold shadow-sm ${currentQuestionIndex === 0 ? 'invisible' : ''}`}>Back</Button>
                            {currentQuestionIndex < questions.length - 1 ? (
                                <Button onClick={saveAndNext} className="px-6 py-3 rounded-full font-semibold shadow-md">Next</Button>
                            ) : (
                                <Button onClick={generatePlan} className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-semibold shadow-md">Generate Plan</Button>
                            )}
                        </div>
                    </div>
                )}
                {screen === 'plan' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Your Business Plan</h2>
                            <Button onClick={startOver} variant="outline" className="px-4 py-2 rounded-full font-semibold shadow-sm">Start Over</Button>
                        </div>
                        <div className="prose max-w-none text-gray-700 mb-8" dangerouslySetInnerHTML={{ __html: generatePlanContent() }} />
                    </div>
                )}
            </div>
          )}

            {/* Lead Magnet Modal */}
            {showLeadMagnet && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full">
                        {!showLeadForm ? (
                            <>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Validate Your Business?</h3>
                                <p className="text-gray-600 mb-4">You've outlined your startup costs. We can help you **get over the biggest hurdle of gaining users and getting customer validation, by shortening their speed to market!**</p>
                                <p className="text-gray-600 mb-6">Join us to validate your direct sales model and receive a templated version of our app. This includes a personal one-on-one pitch session to a team of experts.</p>
                                <Button onClick={() => setShowLeadForm(true)} className="w-full px-6 py-3 bg-green-600 text-white rounded-full font-semibold shadow-md hover:bg-green-700">Get My Plan & My One-on-One Session</Button>
                                <Button onClick={() => { setShowLeadMagnet(false); if (currentQuestionIndex < questions.length - 1) setCurrentQuestionIndex(currentQuestionIndex + 1); }} className="w-full mt-2 px-6 py-3 bg-gray-200 text-gray-800 rounded-full font-semibold hover:bg-gray-300">No thanks, continue working on my financials</Button>
                            </>
                        ) : (
                            <>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Join the Pilot!</h3>
                                <p className="text-gray-600 mb-4">Enter your name and email to get started and download your plan.</p>
                                <div className="space-y-4">
                                    <Input type="text" id="name-input" placeholder="Your Name" className="w-full p-3 border border-gray-300 rounded-lg" />
                                    <Input type="email" id="email-input" placeholder="Your Email" className="w-full p-3 border border-gray-300 rounded-lg" />
                                    <Button onClick={handleLeadSubmit} className="w-full px-6 py-3 bg-blue-600 text-white rounded-full font-semibold shadow-md hover:bg-blue-700">Get My Plan</Button>

                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
            
            {/* Message Modal */}
            {showMessage.show && (
                 <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full text-center">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{showMessage.title}</h3>
                        <p className="text-gray-600 mb-4">{showMessage.message}</p>
                        <Button onClick={() => setShowMessage({ show: false, title: '', message: '' })}>OK</Button>                    </div>
                </div>
            )}
        </div>
    );
};

export default BusinessPlanGenerator;

    

    

    
