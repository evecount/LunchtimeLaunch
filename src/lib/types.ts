import type { LucideIcon } from 'lucide-react';

export type CanvasSectionId =
  | 'problem'
  | 'solution'
  | 'keyMetrics'
  | 'uniqueValueProposition'
  | 'unfairAdvantage'
  | 'channels'
  | 'customerSegments'
  | 'costStructure'
  | 'revenueStreams'
  | 'company_name'
  | 'founder_name'
  | 'industry'
  | 'startup_capital'
  | 'cost_of_sale'
  | 'profit_per_unit'
  | 'competitors'
  | 'competitor_notes'
  | 'logo_shape'
  | 'logo_text_inside'
  | 'geographic_region';

export type LeanCanvasData = Record<CanvasSectionId, string>;

export interface CanvasSection {
  id: CanvasSectionId;
  title: string;
  question: string;
  icon: LucideIcon;
}
