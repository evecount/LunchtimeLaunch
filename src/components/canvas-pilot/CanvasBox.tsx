import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CanvasSection } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CanvasBoxProps {
  section: CanvasSection;
  content: string;
  className?: string;
}

export function CanvasBox({ section, content, className }: CanvasBoxProps) {
  const Icon = section.icon;

  return (
    <Card className={cn('flex flex-col shadow-sm hover:shadow-md transition-shadow', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-headline">{section.title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-sm text-foreground whitespace-pre-wrap">
          {content || <span className="text-muted-foreground/70">Empty</span>}
        </div>
      </CardContent>
    </Card>
  );
}
