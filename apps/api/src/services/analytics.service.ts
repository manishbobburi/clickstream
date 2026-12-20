import { analyticsRepository } from '@click-stream/db';
import {
  OverviewQuery,
  MetricComparison,
  PeriodTotals,
  OverviewResponse,
  EventsTimeseriesQuery,
  EventsTimeseriesResponse,
  BreakdownQuery,
  BreakdownResponse,
  TopEventsQuery,
  TopEventsResponse,
  TopEvent,
  TopPagesQuery,
  TopPagesResponse,
  TopPage,
  TimeseriesResponse,
  TimeseriesQuery,
} from '@click-stream/shared';

async function getOverview(projectId: string, query: OverviewQuery): Promise<OverviewResponse> {
  const { current, previous } = query;

  const totals = await analyticsRepository.getOverview({ projectId, current, previous });

  const cur = derive(totals.current);
  const prev = totals.previous ? derive(totals.previous) : null;
  const prevHasData = (totals.previous?.sessions ?? 0) > 0;

  return {
    visitors: compare(cur.visitors, prev?.visitors ?? null, 'count', prevHasData),
    sessions: compare(cur.sessions, prev?.sessions ?? null, 'count', prevHasData),
    pageviews: compare(cur.pageviews, prev?.pageviews ?? null, 'count', prevHasData),
    viewsPerSession: compare(
      cur.viewsPerSession,
      prev?.viewsPerSession ?? null,
      'count',
      prevHasData
    ),
    bounceRate: compare(cur.bounceRate, prev?.bounceRate ?? null, 'rate', prevHasData),
    avgSessionDuration: compare(
      cur.avgSessionDuration,
      prev?.avgSessionDuration ?? null,
      'count',
      prevHasData
    ),
  };
}

async function getTimeseries(
  projectId: string,
  query: TimeseriesQuery
): Promise<TimeseriesResponse> {
  const { from, to, granularity, timezone } = query;

  const points = await analyticsRepository.getTimeseries({
    projectId,
    from,
    to,
    granularity,
    timezone,
  });

  return { granularity, timezone, points };
}

async function getEventsTimeseries(
  projectId: string,
  query: EventsTimeseriesQuery
): Promise<EventsTimeseriesResponse> {
  const points = await analyticsRepository.getEventsTimeseries({ projectId, ...query });

  return { granularity: query.granularity, timezone: query.timezone, points };
}

async function getBreakdown(query: BreakdownQuery): Promise<BreakdownResponse> {
  const rows = await analyticsRepository.getBreakdown(query);

  return rows.map((row) => ({
    label: row.label ?? 'Unknown',
    count: Number(row.count),
  }));
}

async function getTopEvents(query: TopEventsQuery): Promise<TopEventsResponse> {
  const [rows, totalEvents] = await Promise.all([
    analyticsRepository.getTopEvents(query),
    analyticsRepository.getTotalEvents({
      projectId: query.projectId,
      current: { from: query.from, to: query.to },
    }),
  ]);

  const topEvents: TopEvent[] = rows.map((e) => {
    const count = Number(e.count);

    return {
      event: e.event,
      count,
      percentage: totalEvents === 0 ? 0 : Number(((count / totalEvents) * 100).toFixed(2)),
    };
  });

  return {
    totalEvents,
    topEvents,
  };
}

async function getTopPages(query: TopPagesQuery): Promise<TopPagesResponse> {
  const [records, totalPageViews] = await Promise.all([
    analyticsRepository.getTopPages(query),
    analyticsRepository.getTotalPageViews(query),
  ]);

  const topPages: TopPage[] = records.map((e) => {
    const count = Number(e.count);

    return {
      page: e.page,
      count,
      percentage: totalPageViews === 0 ? 0 : Number(((count / totalPageViews) * 100).toFixed(2)),
    };
  });

  return {
    totalPageViews,
    topPages,
  };
}

function compare(
  cur: number,
  prev: number | null,
  kind: 'count' | 'rate',
  prevHasData = true
): MetricComparison {
  if (prev === null) return { current: cur, previous: null, delta: null, deltaType: null };

  if (!prevHasData)
    return { current: cur, previous: 0, delta: null, deltaType: cur === 0 ? null : 'new' };

  if (kind === 'rate') return { current: cur, previous: prev, delta: cur - prev, deltaType: 'pp' };

  if (prev === 0) {
    if (cur === 0) return { current: cur, previous: 0, delta: 0, deltaType: 'percent' };

    return { current: cur, previous: 0, delta: null, deltaType: 'new' };
  }

  return { current: cur, previous: prev, delta: ((cur - prev) / prev) * 100, deltaType: 'percent' };
}

const safeDiv = (a: number, b: number) => (b === 0 ? 0 : a / b);

function derive(t: PeriodTotals) {
  return {
    visitors: t.visitors,
    sessions: t.sessions,
    pageviews: t.pageviews,
    viewsPerSession: safeDiv(t.pageviews, t.sessions),
    bounceRate: safeDiv(t.bouncedSessions, t.sessions) * 100,
    avgSessionDuration: t.avgDurationS,
  };
}

export { getOverview, getTimeseries, getEventsTimeseries, getBreakdown, getTopEvents, getTopPages };
