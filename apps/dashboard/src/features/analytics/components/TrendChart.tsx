import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  XAxis,
  YAxis,
  type RectangleProps,
} from 'recharts';
import { Info } from 'lucide-react';

import { QueryError } from '@/components/common/QueryError';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatCompactNumber, formatNumber } from '@/lib/utils';
import { useChartGranularity, useOverview, useTimeseries } from '../hooks';
import { formatBucketLabel, formatBucketTick } from '../timeseries';
import type { Granularity, TimeseriesBucket } from '../types';

const GRANULARITY_LABELS: Record<Granularity, string> = {
  hour: 'Hour',
  day: 'Day',
  week: 'Week',
  month: 'Month',
};
const METRICS = ['visitors', 'pageviews', 'sessions'] as const;
type TrendMetric = (typeof METRICS)[number];

const chartConfig = {
  visitors: { label: 'Visitors', color: 'var(--primary)' },
  pageviews: { label: 'Pageviews', color: 'var(--primary)' },
  sessions: { label: 'Sessions', color: 'var(--primary)' },
} satisfies ChartConfig;

export function TrendChart() {
  const { granularity, options, setGranularity } = useChartGranularity();
  const { data, isPending, isError, isFetching, refetch } = useTimeseries(granularity);
  const overview = useOverview();
  const [activeMetric, setActiveMetric] = useState<TrendMetric>('visitors');

  if (isPending) return <TrendChartSkeleton />;

  if (isError) {
    return (
      <QueryError
        title="Unable to load trend"
        description="We couldn't load your traffic chart."
        onRetry={refetch}
      />
    );
  }

  const dataGranularity = data.granularity;
  const hasData = data.buckets.some((b) => b[activeMetric] > 0);
  const metricLabel = chartConfig[activeMetric].label.toLowerCase();

  return (
    <Card className="@container py-0">
      <CardHeader className="flex flex-col items-stretch border-b border-foreground/5 p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0">
          <div className="flex items-center gap-3">
            <CardTitle>Traffic</CardTitle>

            {options.length > 1 && (
              <Select
                value={granularity}
                onValueChange={(value) => value && setGranularity(value as Granularity)}
              >
                <SelectTrigger size="sm" className="h-7 w-22">
                  <SelectValue>{GRANULARITY_LABELS[granularity]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {options.map((g) => (
                    <SelectItem key={g} value={g}>
                      {GRANULARITY_LABELS[g]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <CardDescription className="flex items-center gap-1.5">
            {chartConfig[activeMetric].label} per {dataGranularity}
            {(activeMetric === 'visitors' || activeMetric === 'sessions') && (
              <Tooltip>
                <TooltipTrigger
                  aria-label={`About ${metricLabel} counts`}
                  className="cursor-help text-muted-foreground hover:text-foreground"
                >
                  <Info className="size-3.5" />
                </TooltipTrigger>
                <TooltipContent>
                  {activeMetric === 'visitors'
                    ? `Visitors are unique per ${dataGranularity}, so bars won't add up to the total.`
                    : `A session that spans two ${dataGranularity}s is counted in both, so bars can add up to more than the total.`}
                </TooltipContent>
              </Tooltip>
            )}
          </CardDescription>
        </div>

        <div className="grid grid-cols-3 @2xl:flex">
          {METRICS.map((metric) => (
            <button
              key={metric}
              type="button"
              data-active={activeMetric === metric}
              onClick={() => setActiveMetric(metric)}
              className="relative z-30 flex min-w-0 flex-col justify-center gap-1 border-l border-foreground/5 px-4 py-4 text-left even:border-l data-[active=true]:bg-muted/80 @2xl:w-40 @2xl:border-t-0 @2xl:px-6 @2xl:py-6"
            >
              <span className="text-xs text-muted-foreground">{chartConfig[metric].label}</span>
              <span className="text-lg leading-none font-bold tabular-nums @2xl:text-3xl">
                {formatNumber(overview.data?.[metric].current)}
              </span>
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="relative px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className={cn('aspect-auto h-62.5 w-full transition-opacity', isFetching && 'opacity-60')}
        >
          <BarChart data={data.buckets} margin={{ left: 4, right: 12 }}>
            {hasData && <CartesianGrid vertical={false} strokeDasharray="3 3" />}
            <XAxis
              hide={!hasData}
              dataKey="key"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              interval="preserveStartEnd"
              tickFormatter={(key: string) => formatBucketTick(key, dataGranularity)}
            />
            <YAxis
              hide={!hasData}
              domain={hasData ? undefined : [0, 1]}
              tickLine={false}
              axisLine={false}
              width={36}
              allowDecimals={false}
              tickFormatter={formatCompactNumber}
            />
            {hasData && (
              <ChartTooltip
                cursor={{ fillOpacity: 0.08 }}
                content={
                  <ChartTooltipContent
                    className="w-47.5"
                    nameKey={activeMetric}
                    labelFormatter={(_, payload) => {
                      const row = payload?.[0]?.payload as TimeseriesBucket | undefined;
                      if (!row) return null;
                      const label = formatBucketLabel(row.key, dataGranularity);
                      return row.isCurrent ? `${label} (in progress)` : label;
                    }}
                  />
                }
              />
            )}
            <Bar
              dataKey={activeMetric}
              fill={`var(--color-${activeMetric})`}
              radius={4}
              maxBarSize={40}
              shape={TrendBar}
            />
          </BarChart>
        </ChartContainer>

        {!hasData && (
          <Empty className="pointer-events-none absolute inset-x-0 top-6 bottom-18 flex items-center justify-center text-muted-foreground sm:top-10">
            <EmptyTitle>No {chartConfig[activeMetric].label.toLowerCase()} recorded</EmptyTitle>
            <EmptyDescription className="max-w-sm text-pretty">
              Nothing recorded for this range. Try a wider range, or check back later.
            </EmptyDescription>
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}

function TrendBar(props: RectangleProps & { payload?: TimeseriesBucket }) {
  return <Rectangle {...props} fillOpacity={props.payload?.isCurrent ? 0.5 : 1} />;
}

export function TrendChartSkeleton() {
  return (
    <Card className="py-0">
      <CardHeader className="flex flex-col items-stretch border-b border-foreground/5 p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-2 px-6 py-4">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex">
          {METRICS.map((m) => (
            <div
              key={m}
              className="flex flex-1 flex-col justify-center gap-2 border-l border-foreground/5 px-6 py-4 sm:border-t-0 sm:border-l sm:px-8"
            >
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-8 w-14" />
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent className="sm:p-6">
        <Skeleton className="h-62.5 w-full" />
      </CardContent>
    </Card>
  );
}
