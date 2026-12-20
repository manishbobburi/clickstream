import type { Granularity } from '@click-stream/shared';
export type {
  OverviewQuery,
  OverviewResponse,
  MetricComparison,
  TopPage,
  TopPagesResponse,
  TopEvent,
  TopEventsResponse,
  BreakdownRecord,
  BreakdownResponse,
  Granularity,
  TimeseriesQuery,
  TimeseriesResponse,
  EventsTimeseriesResponse,
  EventsTimeseriesQuery,
} from '@click-stream/shared';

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

export interface EventsTrendBucket {
  key: string;
  events: number;
  visitors: number;
  isCurrent: boolean;
}

export interface EventsTrendSeries {
  granularity: Granularity;
  buckets: EventsTrendBucket[];
}

export const EVENT_TREND_INTERVALS = ['hour', 'day', 'week'] as const;

export type EventTrendInterval = (typeof EVENT_TREND_INTERVALS)[number];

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
