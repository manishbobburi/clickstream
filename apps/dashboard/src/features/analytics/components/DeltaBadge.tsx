import { TrendingDown, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import type { MetricComparison } from '../types';

interface DeltaBadgeProps {
  metric: MetricComparison;
  higherIsBetter: boolean;
}

type Tone = 'good' | 'bad' | 'neutral';

const TONE_CLASSES: Record<Tone, string> = {
  good: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  bad: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  neutral: 'border-border bg-muted/50 text-muted-foreground',
};

export function DeltaBadge({ metric, higherIsBetter }: DeltaBadgeProps) {
  const { delta, deltaType } = metric;

  if (deltaType === null || deltaType === undefined) return null;

  if (deltaType === 'new') {
    return (
      <Badge variant="outline" className={cn('gap-1', TONE_CLASSES.neutral)}>
        New
      </Badge>
    );
  }

  if (delta === null) return null;

  const rounded = Math.round(delta * 10) / 10;
  const direction = Math.sign(rounded);
  const tone: Tone =
    direction === 0 ? 'neutral' : direction > 0 === higherIsBetter ? 'good' : 'bad';
  const Icon = direction > 0 ? TrendingUp : direction < 0 ? TrendingDown : null;
  const sign = direction > 0 ? '+' : '';
  const suffix = deltaType === 'pp' ? ' pp' : '%';

  return (
    <Badge variant="outline" className={cn('gap-1 tabular-nums', TONE_CLASSES[tone])}>
      {Icon && <Icon className="size-3" />}
      {sign}
      {rounded}
      {suffix}
    </Badge>
  );
}
