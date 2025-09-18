import type { CanvasSection } from '@/lib/types';
import {
  AlertCircle,
  Lightbulb,
  Gauge,
  Gem,
  Zap,
  Truck,
  Users,
  BadgeDollarSign,
  TrendingUp,
  FileText,
  type LucideIcon,
} from 'lucide-react';

export const LEAN_CANVAS_SECTIONS: CanvasSection[] = [
  {
    id: 'problem',
    title: 'Problem',
    question: 'What are the top 1-3 problems you are solving?',
    icon: AlertCircle,
  },
  {
    id: 'solution',
    title: 'Solution',
    question: 'What are the top 3 features of your solution?',
    icon: Lightbulb,
  },
  {
    id: 'keyMetrics',
    title: 'Key Metrics',
    question: 'What are the key numbers that tell you how your business is doing?',
    icon: Gauge,
  },
  {
    id: 'uniqueValueProposition',
    title: 'Unique Value Proposition',
    question: 'What is your clear, compelling message that states why you are different and worth buying?',
    icon: Gem,
  },
  {
    id: 'unfairAdvantage',
    title: 'Unfair Advantage',
    question: 'What is something that cannot be easily copied or bought by your competitors?',
    icon: Zap,
  },
  {
    id: 'channels',
    title: 'Channels',
    question: 'What are your paths to customers?',
    icon: Truck,
  },
  {
    id: 'customerSegments',
    title: 'Customer Segments',
    question: 'Who are your target customers and early adopters?',
    icon: Users,
  },
  {
    id: 'costStructure',
    title: 'Cost Structure',
    question: 'What are your fixed and variable costs?',
    icon: BadgeDollarSign,
  },
  {
    id: 'revenueStreams',
    title: 'Revenue Streams',
    question: 'How will you make money?',
    icon: TrendingUp,
  },
  {
    id: 'supportingDocuments',
    title: 'Supporting Documents',
    question: 'Upload any relevant documents for your business plan (e.g., PDFs, Word documents).',
    icon: FileText,
  },
];
