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
  // Note: 'supportingDocuments' was removed as it's not a standard Lean Canvas text field.
  // We can add it back if we build a file upload feature.

export type LeanCanvasData = Record<CanvasSectionId, string>;

export interface CanvasSection {
  id: CanvasSectionId;
  title: string;
  question: string;
  icon: LucideIcon;
}
