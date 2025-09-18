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
  | 'revenueStreams';

export type LeanCanvasData = Record<CanvasSectionId, string>;

export interface CanvasSection {
  id: CanvasSectionId;
  title: string;
  question: string;
  icon: LucideIcon;
}
