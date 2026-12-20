import { Info } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { QueryError } from '@/components/common/QueryError';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatCompactNumber, formatNumber } from '@/lib/utils';

import {
  formatBucketLabel,
  formatBucketTick,
  GRANULARITY_LABELS,
} from '@/features/analytics/timeseries';
import { useChartGranularity, useEventsTimeseries } from '@/features/analytics/hooks';
import { useEventNameFilter } from '@/features/events/hooks';
import type { Granularity, EventsTrendBucket } from '@/features/analytics/types';

const chartConfig = {
  events: { label: 'Events', color: 'var(--primary)' },
} satisfies ChartConfig;

function describeFilter(events: string[]) {
  if (events.length === 0) return 'All events';
  if (events.length <= 2) return events.join(', ');
  return `${events.slice(0, 2).join(', ')} +${events.length - 2} more`;
}

export function EventsTrendChart() {
  const { granularity, options, setGranularity } = useChartGranularity();
  const { data, isPending, isError, isFetching, refetch } = useEventsTimeseries(granularity);
  const { events: selectedEvents } = useEventNameFilter();

  if (isPending) return <EventsTrendChartSkeleton />;

  if (isError) {
    return (
      <QueryError
        title="Unable to load events trend"
        description="We couldn't load the events chart."
        onRetry={refetch}
      />
    );
  }

  const dataGranularity = data.granularity;
  const total = data.buckets.reduce((sum, b) => sum + b.events, 0);

  return (
    <Card className="@container py-0">
      <CardHeader className="flex flex-col items-stretch border-b border-foreground/5 p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0">
          <div className="flex items-center gap-3">
            <CardTitle>Events</CardTitle>

            {options.length > 1 && (
              <Select
                value={granularity}
                onValueChange={(value) => value && setGranularity(value as Granularity)}
              >
                <SelectTrigger size="sm" className="w-28">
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
            {describeFilter(selectedEvents)} per {dataGranularity}
            <Tooltip>
              <TooltipTrigger
                aria-label="About event counts"
                className="cursor-help text-muted-foreground hover:text-foreground"
              >
                <Info className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>
                Bars count every matching event. Unique visitors per {dataGranularity} are shown in
                the tooltip and don't add up across bars.
              </TooltipContent>
            </Tooltip>
          </CardDescription>
        </div>

        <div className="flex flex-col justify-center gap-1 border-l border-foreground/5 px-6 py-4 sm:border-t-0 sm:border-l sm:px-8 sm:py-6">
          <span className="text-xs text-muted-foreground">Total events</span>
          <span className="text-lg leading-none font-bold tabular-nums sm:text-3xl">
            {formatNumber(total)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="relative px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className={cn('aspect-auto h-62.5 w-full transition-opacity', isFetching && 'opacity-60')}
        >
          <BarChart data={data.buckets} margin={{ left: 4, right: 12 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="key"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              interval="preserveStartEnd"
              tickFormatter={(key: string) => formatBucketTick(key, dataGranularity)}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={36}
              allowDecimals={false}
              tickFormatter={formatCompactNumber}
            />
            <ChartTooltip
              cursor={{ fillOpacity: 0.08 }}
              content={
                <ChartTooltipContent
                  className="w-50"
                  hideIndicator
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as EventsTrendBucket | undefined;
                    if (!row) return null;
                    const label = formatBucketLabel(row.key, dataGranularity);
                    return row.isCurrent ? `${label} (in progress)` : label;
                  }}
                  formatter={(_value, _name, item) => {
                    const row = item.payload as EventsTrendBucket;
                    return (
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">Events</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatNumber(row.events)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">Unique visitors</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatNumber(row.visitors)}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="events" fill="var(--color-events)" radius={4} maxBarSize={40}>
              {data.buckets.map((bucket) => (
                <Cell key={bucket.key} fillOpacity={bucket.isCurrent ? 0.5 : 1} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function EventsTrendChartSkeleton() {
  return (
    <Card className="py-0">
      <CardHeader className="flex flex-col items-stretch border-b p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-2 px-6 py-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="flex flex-col justify-center gap-2 border-t px-6 py-4 sm:border-t-0 sm:border-l sm:px-8">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-14" />
        </div>
      </CardHeader>
      <CardContent className="sm:p-6">
        <Skeleton className="h-62.5 w-full" />
      </CardContent>
    </Card>
  );
}
