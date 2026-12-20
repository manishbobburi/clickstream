import { api } from '@/lib/api';
import type {
  OverviewQuery,
  OverviewResponse,
  TopPagesQuery,
  TopPagesResponse,
  TopEventsQuery,
  TopEventsResponse,
  BreakdownQuery,
  BreakdownResponse,
  EventsTimeseriesQuery,
  EventsTimeseriesResponse,
} from './types';
import type { TimeseriesQuery, TimeseriesResponse } from '@click-stream/shared';

export async function getOverview(
  projectId: string,
  query: OverviewQuery
): Promise<OverviewResponse> {
  return api.get<OverviewResponse>(`/projects/${projectId}/analytics/overview`, {
    params: {
      from: query.current.from.toISOString(),
      to: query.current.to.toISOString(),
      ...(query.previous && {
        prevFrom: query.previous.from.toISOString(),
        prevTo: query.previous.to.toISOString(),
      }),
    },
  });
}

export async function getTimeseries(
  projectId: string,
  query: TimeseriesQuery
): Promise<TimeseriesResponse> {
  return api.get<TimeseriesResponse>(`/projects/${projectId}/analytics/timeseries`, {
    params: {
      from: query.from.toISOString(),
      to: query.to.toISOString(),
      granularity: query.granularity,
      timezone: query.timezone,
    },
  });
}

export async function getEventsTimeseries(
  projectId: string,
  query: EventsTimeseriesQuery
): Promise<EventsTimeseriesResponse> {
  return api.get<EventsTimeseriesResponse>(`/projects/${projectId}/analytics/event-timeseries`, {
    params: {
      from: query.from.toISOString(),
      to: query.to.toISOString(),
      granularity: query.granularity,
      timezone: query.timezone,
      ...(query.events?.length && { events: query.events.join(',') }),
    },
  });
}

export async function getTopPages(
  projectId: string,
  query: TopPagesQuery
): Promise<TopPagesResponse> {
  return api.get<TopPagesResponse>(`/projects/${projectId}/analytics/top-pages`, {
    params: {
      from: query.from,
      to: query.to,
      k: query.k,
    },
  });
}

export async function getTopEvents(
  projectId: string,
  query: TopEventsQuery
): Promise<TopEventsResponse> {
  return api.get<TopEventsResponse>(`/projects/${projectId}/analytics/top-events`, {
    params: {
      from: query.from,
      to: query.to,
      k: query.events_top,
    },
  });
}

export async function getBreakdown(
  projectId: string,
  query: BreakdownQuery
): Promise<BreakdownResponse> {
  return api.get<BreakdownResponse>(`/projects/${projectId}/analytics/breakdown`, {
    params: {
      from: query.from,
      to: query.to,
      dimension: query.dimension,
    },
  });
}
