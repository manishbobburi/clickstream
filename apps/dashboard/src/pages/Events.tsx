import { EventsList } from '@/features/events/components/EventList';
import { EventsTrendChart } from '@/features/analytics/components/EventTrend';
import { EmptyEvents } from '@/features/events/components/EmptyEvents';

import { useEvents } from '@/features/events/hooks';

export function EventsPage() {
  const { data, isPending } = useEvents();

  const isEmpty = !isPending && data?.events.length === 0;

  return isEmpty ? (
    <EmptyEvents />
  ) : (
    <div className="flex-col space-y-6">
      <EventsTrendChart />
      <EventsList />
    </div>
  );
}
