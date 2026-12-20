import type {
  OverviewQuery,
  TimeseriesQuery,
  TopPagesQuery,
  TopEventsQuery,
  BreakdownQuery,
  EventsTimeseriesQuery,
} from './types';

export const analyticsKeys = {
  all: ['analytics'] as const,

  overview: (projectId: string, query: OverviewQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'overview',
      {
        from: query.current.from.toISOString(),
        to: query.current.to.toISOString(),
        prevFrom: query.previous?.from.toISOString() ?? null,
        prevTo: query.previous?.to.toISOString() ?? null,
      },
    ] as const,

  timeseries: (projectId: string, q: TimeseriesQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'timeseries',
      {
        from: q.from.toISOString(),
        to: q.to.toISOString(),
        granularity: q.granularity,
        timezone: q.timezone,
      },
    ] as const,

  eventsTimeseries: (projectId: string, q: EventsTimeseriesQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'events-timeseries',
      {
        from: q.from.toISOString(),
        to: q.to.toISOString(),
        granularity: q.granularity,
        timezone: q.timezone,
        events: q.events ?? [],
      },
    ] as const,

  topPages: (projectId: string, query: TopPagesQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'top-pages',
      {
        from: query.from.toISOString(),
        to: query.to.toISOString(),
      },
    ] as const,

  topEvents: (projectId: string, query: TopEventsQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'top-events',
      {
        from: query.from.toISOString(),
        to: query.to.toISOString(),
      },
    ] as const,

  breakdown: (projectId: string, query: BreakdownQuery) =>
    [
      ...analyticsKeys.all,
      projectId,
      'breakdown',
      query.from.toISOString(),
      query.to.toISOString(),
      query.dimension,
    ] as const,
};
