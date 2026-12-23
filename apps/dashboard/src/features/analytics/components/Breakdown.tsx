import { useState } from 'react';
import { Globe, Link2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryError } from '@/components/common/QueryError';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { domainForSource } from '@click-stream/shared';

import { useBreakdown } from '../hooks';
import { cn, formatCompactNumber } from '@/lib/utils';
import type { BreakdownDimensionPreset } from '../types';
import { DIMENSION_LABELS, DIMENSION_OPTIONS } from '../breakdown';
import { AnalyticsList, AnalyticsListSkeleton, type AnalyticsListItem } from './AnalyticsList';

export function Breakdown() {
  const { data, isPending, isError, refetch, dimension, setDimension, isPlaceholderData } =
    useBreakdown();

  if (isPending) {
    return <BreakdownSkeleton />;
  }

  if (isError) {
    return (
      <QueryError
        title="Unable to load breakdown"
        description="We couldn't load this breakdown."
        onRetry={refetch}
      />
    );
  }

  const items: AnalyticsListItem[] = data.items.map((item) => ({
    key: item.label,
    label: item.label,
    secondary: { value: item.visitors, label: 'unique visitors' },
    share: item.percentage,
    icon: data.dimension === 'referrer' ? <SourceIcon name={item.label} /> : undefined,
  }));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex flex-1 flex-col justify-center gap-1">
          <CardTitle>Breakdown</CardTitle>
          <CardDescription>
            Visitors by {DIMENSION_LABELS[dimension].toLowerCase()}
            {!isPlaceholderData && ` · ${formatCompactNumber(data.totalVisitors)} total`}
          </CardDescription>
        </div>

        <DimensionSelect value={dimension} onChange={setDimension} />
      </CardHeader>

      <CardContent>
        <div className={cn('transition-opacity', isPlaceholderData && 'opacity-50')}>
          <AnalyticsList items={items} emptyMessage="No visitors recorded for this range" />
        </div>
      </CardContent>
    </Card>
  );
}

function BreakdownSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex flex-1 flex-col justify-center gap-1">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>

        <Skeleton className="h-9 w-20" />
      </CardHeader>

      <CardContent>
        <AnalyticsListSkeleton />
      </CardContent>
    </Card>
  );
}

interface DimensionProps {
  value: BreakdownDimensionPreset;
  onChange: (value: BreakdownDimensionPreset) => void;
}

function DimensionSelect({ value, onChange }: DimensionProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => next && onChange(next as BreakdownDimensionPreset)}
      items={DIMENSION_OPTIONS}
    >
      <SelectTrigger className="w-28 shrink-0" aria-label="Breakdown dimension">
        <SelectValue />
      </SelectTrigger>

      <SelectContent alignItemWithTrigger={false}>
        {DIMENSION_OPTIONS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function SourceIcon({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  const domain = domainForSource(name);

  if (name === 'Direct/None') return <Link2 className="size-4 text-muted-foreground" aria-hidden />;

  if (!domain || failed) return <Globe className="size-4 text-muted-foreground" aria-hidden />;

  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      className="size-4 rounded-sm"
      onError={() => setFailed(true)}
    />
  );
}
