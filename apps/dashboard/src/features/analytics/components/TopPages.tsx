import { Skeleton } from '@/components/ui/skeleton';
import { QueryError } from '@/components/common/QueryError';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatCompactNumber } from '@/lib/utils';

import { useTopPages } from '../hooks';
import { AnalyticsList, AnalyticsListSkeleton, type AnalyticsListItem } from './AnalyticsList';

export function TopPages() {
  const { data, isPending, isError, refetch } = useTopPages();

  if (isPending) {
    return <TopPagesSkeleton />;
  }

  if (isError) {
    return <QueryError onRetry={refetch} />;
  }

  const items: AnalyticsListItem[] = data.topPages.map((item) => ({
    key: item.page,
    label: item.page || '/',
    count: item.count,
    secondary: { value: item.visitors, label: 'unique visitors' },
    share: item.percentage,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top pages</CardTitle>
        <CardDescription>
          Total page views: {formatCompactNumber(data.totalPageViews)}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <AnalyticsList items={items} emptyMessage="No page views recorded" />
      </CardContent>
    </Card>
  );
}

function TopPagesSkeleton() {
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
