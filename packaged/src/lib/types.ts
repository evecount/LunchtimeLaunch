export type Intake = {
  companyName: string;
  founderName: string;
  industry: string;
  problem: string;
  customerSegments: string;
  solution: string;
  uniqueValueProposition: string;
  channels: string;
  revenueStreams: string;
  costStructure: string;
  keyMetrics: string;
  unfairAdvantage: string;
  competitorNotes: string;
  startupCapitalNotes: string;
  email: string;
};

export type Preview = {
  companyName: string;
  problem: string;
  customerSegments: string;
  summary: string;
};

export type LeanCanvas = {
  companyName: string;
  problem: string;
  solution: string;
  keyMetrics: string;
  uniqueValueProposition: string;
  unfairAdvantage: string;
  channels: string;
  customerSegments: string;
  costStructure: string;
  revenueStreams: string;
  nextActions: [string, string, string];
  disclaimer: string;
};

export type OrderStatus =
  | 'draft'
  | 'checkout'
  | 'paid'
  | 'generating'
  | 'ready'
  | 'failed'
  | 'refunded';

export type Order = {
  id: string;
  status: OrderStatus;
  intake: Intake;
  preview: Preview | null;
  canvas: LeanCanvas | null;
  markdown: string | null;
  stripeSessionId: string | null;
  paymentIntentId: string | null;
  email: string | null;
  generationError: string | null;
  generationAttempts: number;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  deliveredAt: string | null;
  refundedAt: string | null;
};

export const CANVAS_BLOCKS = [
  { id: 'problem', title: 'Problem' },
  { id: 'solution', title: 'Solution' },
  { id: 'keyMetrics', title: 'Key Metrics' },
  { id: 'uniqueValueProposition', title: 'Unique Value Proposition' },
  { id: 'unfairAdvantage', title: 'Unfair Advantage' },
  { id: 'channels', title: 'Channels' },
  { id: 'customerSegments', title: 'Customer Segments' },
  { id: 'costStructure', title: 'Cost Structure' },
  { id: 'revenueStreams', title: 'Revenue Streams' },
] as const;
