import { Skeleton } from '@/components/ui/skeleton';
import { QueryError } from '@/components/common/QueryError';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatCompactNumber, formatPercent, formatNumber } from '@/lib/utils';

import { useTopEvents } from '../hooks';
import { AnalyticsList, AnalyticsListSkeleton, type AnalyticsListItem } from './AnalyticsList';

export function TopEvents() {
  const { data, isPending, isError, refetch } = useTopEvents();

  if (isPending) {
    return <TopEventsSkeleton />;
  }

  if (isError) {
    return (
      <QueryError
        title="Unable to load top events"
        description="We couldn't load your dashboard metrics."
        onRetry={refetch}
      />
    );
  }

  const items: AnalyticsListItem[] = data.topEvents.map((item) => ({
    key: item.event,
    label: item.event,
    count: item.count,
    secondary: { value: item.visitors, label: 'unique visitors' },
    share: item.percentage,
    details: (
      <div className="flex flex-col gap-1 text-xs">
        <span className="font-medium">{item.event}</span>
        <span>{formatNumber(item.count)} events</span>
        <span>{formatNumber(item.visitors)} unique visitors</span>
        <span>{formatPercent(item.percentage)} of custom events</span>
      </div>
    ),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top events</CardTitle>
        <CardDescription>Custom events: {formatCompactNumber(data.totalEvents)}</CardDescription>
      </CardHeader>

      <CardContent>
        <AnalyticsList items={items} emptyMessage="No custom events recorded" />
      </CardContent>
    </Card>
  );
}

function TopEventsSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>

      <CardContent>
        <AnalyticsListSkeleton />
      </CardContent>
    </Card>
  );
}
