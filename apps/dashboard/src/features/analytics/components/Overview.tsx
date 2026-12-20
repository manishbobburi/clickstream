import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { QueryError } from '@/components/common/QueryError';

import { OverviewSkeleton } from './OverviewSkeleton';
import { DeltaBadge } from './DeltaBadge';
import { useDateRange, type DateRangePreset } from '../date-range';
import { useOverview } from '../hooks';
import type { OverviewResponse } from '../types';
import { formatNumber, formatPercent, formatDecimal, formatDuration } from '@/lib/utils';

interface KpiConfig {
  key: keyof OverviewResponse;
  label: string;
  format: (value: number) => string;
  higherIsBetter: boolean;
}

export const KPIS: KpiConfig[] = [
  { key: 'visitors', label: 'Visitors', format: formatNumber, higherIsBetter: true },
  { key: 'sessions', label: 'Sessions', format: formatNumber, higherIsBetter: true },
  { key: 'pageviews', label: 'Pageviews', format: formatNumber, higherIsBetter: true },
  { key: 'bounceRate', label: 'Bounce rate', format: formatPercent, higherIsBetter: false },
  {
    key: 'avgSessionDuration',
    label: 'Avg. session duration',
    format: formatDuration,
    higherIsBetter: true,
  },
  {
    key: 'viewsPerSession',
    label: 'Views per session',
    format: (v) => formatDecimal(v, 2),
    higherIsBetter: true,
  },
];

function getComparisonLabel(preset: DateRangePreset) {
  switch (preset) {
    case 'last-24-hours':
      return 'vs previous 24 hrs';
    case 'today':
      return 'vs same time yesterday';
    case 'last-7-days':
      return 'vs previous 7 days';
    case 'last-30-days':
      return 'vs previous 30 days';
    case 'last-90-days':
      return 'vs previous 90 days';
    case 'this-month':
      return 'vs same period last month';
    case 'last-month':
      return 'vs the month before';
    case 'custom':
      return 'vs previous period';
  }
}

export function Overview() {
  const { dateRange } = useDateRange();
  const { data, isPending, isError, isFetching, refetch } = useOverview();

  if (isPending) {
    return <OverviewSkeleton />;
  }

  if (isError) {
    return (
      <QueryError
        title="Unable to load overview"
        description="We couldn't load your dashboard metrics."
        onRetry={refetch}
      />
    );
  }

  const comparisonLabel = getComparisonLabel(dateRange.preset);

  return (
    <div
      className={cn(
        'grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6',
        isFetching && 'opacity-60'
      )}
    >
      {KPIS.map(({ key, label, format, higherIsBetter }) => {
        const metric = data[key];

        return (
          <Card key={key} className="@container/card">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl  tabular-nums @[250px]/card:text-3xl">
                {format(metric.current)}
              </CardTitle>
              <CardAction>
                <DeltaBadge metric={metric} higherIsBetter={higherIsBetter} />
              </CardAction>
            </CardHeader>

            {metric.previous !== null && (
              <CardFooter className="text-sm text-muted-foreground">{comparisonLabel}</CardFooter>
            )}
          </Card>
        );
      })}
    </div>
  );
}
