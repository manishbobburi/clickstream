import { GRANULARITIES } from '../constants/index.js';

interface OverviewQuery {
  current: { from: Date; to: Date };
  previous?: { from: Date; to: Date };
}

interface OverviewFilters {
  projectId: string;
  current: { from: Date; to: Date };
  previous?: { from: Date; to: Date };
}

type DeltaType = 'percent' | 'pp' | 'new' | null;

interface MetricComparison {
  current: number;
  previous: number | null;
  delta: number | null;
  deltaType: DeltaType;
}

interface OverviewResponse {
  visitors: MetricComparison;
  sessions: MetricComparison;
  pageviews: MetricComparison;
  viewsPerSession: MetricComparison;
  bounceRate: MetricComparison;
  avgSessionDuration: MetricComparison;
}

interface PeriodTotals {
  visitors: number;
  sessions: number;
  pageviews: number;
  bouncedSessions: number;
  avgDurationS: number;
}

interface OverviewTotals {
  current: PeriodTotals;
  previous: PeriodTotals | null;
}

export type Granularity = (typeof GRANULARITIES)[number];

export interface TimeseriesPoint {
  bucket: string;
  visitors: number;
  sessions: number;
  pageviews: number;
}

export interface TimeseriesResponse {
  granularity: Granularity;
  timezone: string;
  points: TimeseriesPoint[];
}

export interface TimeseriesFilters {
  projectId: string;
  from: Date;
  to: Date;
  granularity: Granularity;
  timezone: string;
}

type TrendInterval = 'hour' | 'day' | 'week' | 'month';

interface EventTrendQuery {
  projectId: string;
  from: Date;
  to: Date;
  interval: TrendInterval;
}

interface EventTrendPoint {
  period: string;
  events: number;
}

type EventTrendResponse = EventTrendPoint[];

type BreakdownDimension = 'device' | 'browser' | 'os' | 'referrer' | 'language';

interface BreakdownQuery {
  projectId: string;
  from: Date;
  to: Date;
  dimension: BreakdownDimension;
}

interface BreakdownRecord {
  label: string;
  count: number;
}

type BreakdownResponse = BreakdownRecord[];

interface TopEventsQuery {
  projectId: string;
  from: Date;
  to: Date;
  k: number;
}

interface TopEvent {
  event: string;
  count: number;
  percentage: number;
}

interface TopEventsResponse {
  totalEvents: number;
  topEvents: TopEvent[];
}

interface TopEventRecord {
  event: string;
  count: bigint;
}

interface TopPagesQuery {
  projectId: string;
  from: Date;
  to: Date;
  k: number;
}

interface TopPage {
  page: string;
  count: number;
  percentage: number;
}

interface TopPagesResponse {
  totalPageViews: number;
  topPages: TopPage[];
}

interface TopPageRecord {
  page: string;
  count: bigint;
}

export {
  OverviewQuery,
  OverviewFilters,
  OverviewResponse,
  MetricComparison,
  OverviewTotals,
  PeriodTotals,
  TrendInterval,
  EventTrendQuery,
  EventTrendPoint,
  EventTrendResponse,
  BreakdownDimension,
  BreakdownQuery,
  BreakdownRecord,
  BreakdownResponse,
  TopEventsQuery,
  TopEvent,
  TopEventRecord,
  TopEventsResponse,
  TopPagesQuery,
  TopPage,
  TopPagesResponse,
  TopPageRecord,
};
