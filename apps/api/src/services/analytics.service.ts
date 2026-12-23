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
  TopPagesQuery,
  TopPagesResponse,
  TimeseriesResponse,
  TimeseriesQuery,
  MAX_BREAKDOWN_ROWS,
  BreakdownRecord,
  BreakdownItem,
  classify,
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

async function getReferrerBreakdown(query: BreakdownQuery): Promise<BreakdownResponse> {
  const { groups, totalVisitors } = await analyticsRepository.getReferrerGroups(query);

  // Classify each raw group, then merge groups that resolve to the same source.
  const merged = new Map<string, number>();
  for (const g of groups) {
    const { source } = classify({
      referrerDomain: g.host,
      utmSource: safeDecode(g.utmSource),
      utmMedium: safeDecode(g.utmMedium),
      ref: safeDecode(g.ref),
    });
    merged.set(source, (merged.get(source) ?? 0) + g.visitors);
  }

  const rows = [...merged.entries()]
    .map(([label, visitors]) => ({ label, visitors }))
    .sort((a, b) => b.visitors - a.visitors || a.label.localeCompare(b.label))
    .slice(0, MAX_BREAKDOWN_ROWS);

  return { dimension: 'referrer', totalVisitors, items: toItems(rows, totalVisitors) };
}

async function getBreakdown(query: BreakdownQuery): Promise<BreakdownResponse> {
  if (query.dimension === 'referrer') return getReferrerBreakdown(query);

  const { rows, totalVisitors } = await analyticsRepository.getBreakdown(query);
  return { dimension: query.dimension, totalVisitors, items: toItems(rows, totalVisitors) };
}

async function getTopEvents(query: TopEventsQuery): Promise<TopEventsResponse> {
  const { rows, totalEvents } = await analyticsRepository.getTopEvents(query);

  return {
    totalEvents,
    topEvents: rows.map((row) => ({
      ...row,
      percentage: totalEvents === 0 ? 0 : (row.count / totalEvents) * 100,
    })),
  };
}

async function getTopPages(query: TopPagesQuery): Promise<TopPagesResponse> {
  const { rows, totalPageViews } = await analyticsRepository.getTopPages(query);

  return {
    totalPageViews,
    topPages: rows.map((row) => ({
      ...row,
      percentage: totalPageViews === 0 ? 0 : (row.count / totalPageViews) * 100,
    })),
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

function safeDecode(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function toItems(rows: BreakdownRecord[], totalVisitors: number): BreakdownItem[] {
  return rows.map((r) => ({
    ...r,
    percentage: totalVisitors === 0 ? 0 : (r.visitors / totalVisitors) * 100,
  }));
}

export { getOverview, getTimeseries, getEventsTimeseries, getBreakdown, getTopEvents, getTopPages };
