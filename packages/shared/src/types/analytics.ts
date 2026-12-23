import { BREAKDOWN_DIMENSIONS, GRANULARITIES } from '../constants/index.js';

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

export interface EventsTimeseriesFilters {
  projectId: string;
  from: Date;
  to: Date;
  granularity: Granularity;
  timezone: string;
  events?: string[];
}

export interface EventsTimeseriesPoint {
  bucket: string;
  events: number;
  visitors: number;
}

export interface EventsTimeseriesResponse {
  granularity: Granularity;
  timezone: string;
  points: EventsTimeseriesPoint[];
}

export type BreakdownDimension = (typeof BREAKDOWN_DIMENSIONS)[number];

interface BreakdownQuery {
  projectId: string;
  from: Date;
  to: Date;
  dimension: BreakdownDimension;
}

interface BreakdownRecord {
  label: string;
  visitors: number;
}

export interface BreakdownResult {
  rows: BreakdownRecord[];
  totalVisitors: number;
}

export interface BreakdownItem {
  label: string;
  visitors: number;
  percentage: number;
}

export interface BreakdownResponse {
  dimension: BreakdownDimension;
  totalVisitors: number;
  items: BreakdownItem[];
}

export interface ReferrerGroup {
  host: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  ref: string | null;
  visitors: number;
}

export interface ReferrerGroupsResult {
  groups: ReferrerGroup[];
  totalVisitors: number;
}

interface TopEventsQuery {
  projectId: string;
  from: Date;
  to: Date;
}

interface TopEventRecord {
  event: string;
  count: number;
  visitors: number;
}

export interface TopEventsResult {
  rows: TopEventRecord[];
  totalEvents: number;
}

interface TopEvent {
  event: string;
  count: number;
  visitors: number;
  percentage: number;
}

interface TopEventsResponse {
  totalEvents: number;
  topEvents: TopEvent[];
}

interface TopPagesQuery {
  projectId: string;
  from: Date;
  to: Date;
}

interface TopPageRecord {
  page: string;
  count: number;
  visitors: number;
}

export interface TopPagesResult {
  rows: TopPageRecord[];
  totalPageViews: number;
}

interface TopPage {
  page: string;
  count: number;
  visitors: number;
  percentage: number;
}

interface TopPagesResponse {
  totalPageViews: number;
  topPages: TopPage[];
}

export {
  OverviewQuery,
  OverviewFilters,
  OverviewResponse,
  MetricComparison,
  OverviewTotals,
  PeriodTotals,
  BreakdownQuery,
  BreakdownRecord,
  TopEventsQuery,
  TopEvent,
  TopEventRecord,
  TopEventsResponse,
  TopPagesQuery,
  TopPage,
  TopPagesResponse,
  TopPageRecord,
};
