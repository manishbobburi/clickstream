import { HeaderActions } from '@/components/layout/HeaderSlot';
import { DateRangeSelector } from '@/features/analytics/date-range/DateRangeSelector';
import { Overview } from '@/features/analytics/components/Overview';
import { TrendChart } from '@/features/analytics/components/TrendChart';
import { TopPages } from '@/features/analytics/components/TopPages';
import { TopEvents } from '@/features/analytics/components/TopEvents';
import { Breakdown } from '@/features/analytics/components/Breakdown';

export function Dashboard() {
  return (
    <>
      <HeaderActions>
        <DateRangeSelector />
      </HeaderActions>

      <div className="flex-col space-y-6">
        <Overview />
        <TrendChart />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3">
          <TopPages />
          <TopEvents />
          <Breakdown />
        </div>
      </div>
    </>
  );
}
