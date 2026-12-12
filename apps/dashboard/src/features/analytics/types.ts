import type { Granularity } from '@click-stream/shared';
export type {
  OverviewQuery,
  OverviewResponse,
  MetricComparison,
  EventTrendPoint,
  EventTrendResponse,
  TopPage,
  TopPagesResponse,
  TopEvent,
  TopEventsResponse,
  BreakdownRecord,
  BreakdownResponse,
  Granularity,
  TimeseriesQuery,
  TimeseriesResponse,
} from '@click-stream/shared';

export const DATE_RANGE_PRESETS = [
  'last-24-hours',
  'today',
  'last-7-days',
  'last-30-days',
  'last-90-days',
  'this-month',
  'last-month',
  'custom',
] as const;

export type DateRangePreset = (typeof DATE_RANGE_PRESETS)[number];

export interface ComparisonRanges {
  current: ResolvedDateRange;
  previous: ResolvedDateRange;
  isPartial: boolean;
}

export interface DashboardDateRange {
  preset: DateRangePreset;
  from?: string;
  to?: string;
}

export interface ResolvedDateRange {
  from: Date;
  to: Date;
}

export interface TimeseriesBucket {
  key: string;
  visitors: number;
  sessions: number;
  pageviews: number;
  isCurrent: boolean;
}

export interface TimeseriesSeries {
  granularity: Granularity;
  buckets: TimeseriesBucket[];
}

export const EVENT_TREND_INTERVALS = ['hour', 'day', 'week'] as const;

export type EventTrendInterval = (typeof EVENT_TREND_INTERVALS)[number];

export interface EventTrendQuery {
  from: Date;
  to: Date;
  interval: EventTrendInterval;
}

export const TOP_K_PRESETS = ['5', '7'] as const;

export type TopPagesPreset = (typeof TOP_K_PRESETS)[number];

export interface TopPagesQuery {
  from: Date;
  to: Date;
  k: TopPagesPreset;
}

export type TopEventsPreset = (typeof TOP_K_PRESETS)[number];

export interface TopEventsQuery {
  from: Date;
  to: Date;
  events_top: TopEventsPreset;
}

export const BREAKDOWN_DIMENSIONS = ['device', 'browser', 'os', 'referrer'] as const;

export type BreakdownDimensionPreset = (typeof BREAKDOWN_DIMENSIONS)[number];

export interface BreakdownQuery {
  from: Date;
  to: Date;
  dimension: BreakdownDimensionPreset;
}
