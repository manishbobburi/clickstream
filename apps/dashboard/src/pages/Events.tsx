import { HeaderActions } from '@/components/layout/HeaderSlot';
import { ExportEventsButton } from '@/features/events/components/ExportEventsButton';
import { DateRangeSelector } from '@/features/analytics/date-range/DateRangeSelector';
import { EventsList } from '@/features/events/components/EventList';
import { EventsTrendChart } from '@/features/analytics/components/EventTrend';
import { EmptyEvents } from '@/features/events/components/EmptyEvents';

import { useEvents } from '@/features/events/hooks';

export function EventsPage() {
  const { data, isPending } = useEvents();

  const isEmpty = !isPending && data?.events.length === 0;

  return (
    <>
      <HeaderActions>
        <DateRangeSelector />
        <ExportEventsButton disabled={isEmpty} />
      </HeaderActions>

      {isEmpty ? (
        <EmptyEvents />
      ) : (
        <div className="flex-col space-y-6">
          <EventsTrendChart />
          <EventsList />
        </div>
      )}
    </>
  );
}
