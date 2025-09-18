'use client';

import { CanvasBox } from '@/components/canvas-pilot/CanvasBox';
import { LEAN_CANVAS_SECTIONS } from '@/lib/constants';
import type { LeanCanvasData } from '@/lib/types';
import { cn } from '@/lib/utils';

interface LeanCanvasProps {
  data: LeanCanvasData;
}

const gridOrder = [
  'problem',
  'solution',
  'keyMetrics',
  'uniqueValueProposition',
  'unfairAdvantage',
  'channels',
  'customerSegments',
  'costStructure',
  'revenueStreams',
];

export function LeanCanvas({ data }: LeanCanvasProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-10 gap-4">
      <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        <CanvasBox section={LEAN_CANVAS_SECTIONS[0]} content={data.problem} className="lg:col-span-1" />
        <CanvasBox section={LEAN_CANVAS_SECTIONS[1]} content={data.solution} className="lg:col-span-1" />
        <CanvasBox section={LEAN_CANVAS_SECTIONS[6]} content={data.customerSegments} className="lg:col-span-1" />
        <CanvasBox section={LEAN_CANVAS_SECTIONS[5]} content={data.channels} className="lg:col-span-1" />
      </div>

      <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
         <CanvasBox section={LEAN_CANVAS_SECTIONS[3]} content={data.uniqueValueProposition} className="h-full" />
      </div>

      <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
         <CanvasBox section={LEAN_CANVAS_SECTIONS[4]} content={data.unfairAdvantage} className="lg:col-span-1"/>
         <CanvasBox section={LEAN_CANVAS_SECTIONS[2]} content={data.keyMetrics} className="lg:col-span-1" />
         <CanvasBox section={LEAN_CANVAS_SECTIONS[9]} content={data.supportingDocuments} className="lg:col-span-2" />
      </div>
      
       <div className="sm:col-span-2 lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CanvasBox section={LEAN_CANVAS_SECTIONS[7]} content={data.costStructure} />
        <CanvasBox section={LEAN_CANVAS_SECTIONS[8]} content={data.revenueStreams} />
      </div>
    </div>
  );
}
