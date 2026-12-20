import {
  addDays,
  addHours,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  eachHourOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  format,
  parseISO,
} from 'date-fns';

import type {
  TimeseriesSeries,
  TimeseriesResponse,
  Granularity,
  EventsTrendSeries,
  EventsTimeseriesResponse,
} from './types';

const KEY_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

function eachBucketStart(from: Date, to: Date, granularity: Granularity): Date[] {
  const interval = { start: from, end: new Date(to.getTime() - 1) };

  switch (granularity) {
    case 'hour':
      return eachHourOfInterval(interval);
    case 'day':
      return eachDayOfInterval(interval);
    case 'week':
      return eachWeekOfInterval(interval, { weekStartsOn: 0 });
    case 'month':
      return eachMonthOfInterval(interval);
  }
}

const ADVANCE: Record<Granularity, (date: Date, n: number) => Date> = {
  hour: addHours,
  day: addDays,
  week: addWeeks,
  month: addMonths,
};

export function fillBuckets<P extends { bucket: string }, V extends object>(
  points: P[],
  from: Date,
  to: Date,
  granularity: Granularity,
  toValues: (point: P | undefined) => V,
  now: Date = new Date()
): Array<V & { key: string; isCurrent: boolean }> {
  const byKey = new Map(points.map((p) => [p.bucket, p]));

  return eachBucketStart(from, to, granularity).map((start) => {
    const key = format(start, KEY_FORMAT);
    const end = ADVANCE[granularity](start, 1);
    return { ...toValues(byKey.get(key)), key, isCurrent: start <= now && now < end };
  });
}

export function buildSeries(response: TimeseriesResponse, from: Date, to: Date): TimeseriesSeries {
  return {
    granularity: response.granularity,
    buckets: fillBuckets(response.points, from, to, response.granularity, (p) => ({
      visitors: p?.visitors ?? 0,
      sessions: p?.sessions ?? 0,
      pageviews: p?.pageviews ?? 0,
    })),
  };
}

export function buildEventsSeries(
  response: EventsTimeseriesResponse,
  from: Date,
  to: Date
): EventsTrendSeries {
  return {
    granularity: response.granularity,
    buckets: fillBuckets(response.points, from, to, response.granularity, (p) => ({
      events: p?.events ?? 0,
      visitors: p?.visitors ?? 0,
    })),
  };
}

export const GRANULARITY_LABELS: Record<Granularity, string> = {
  hour: 'Hour',
  day: 'Day',
  week: 'Week',
  month: 'Month',
};

export function formatBucketTick(key: string, granularity: Granularity): string {
  const date = parseISO(key);

  switch (granularity) {
    case 'hour':
      return date.getHours() === 0 ? format(date, 'MMM d') : format(date, 'h a');
    case 'day':
    case 'week':
      return format(date, 'MMM d');
    case 'month':
      return format(date, 'MMM yyyy');
  }
}

export function formatBucketLabel(key: string, granularity: Granularity): string {
  const date = parseISO(key);

  switch (granularity) {
    case 'hour':
      return format(date, 'EEE, MMM d · h a');
    case 'day':
      return format(date, 'EEE, MMM d, yyyy');
    case 'week':
      return `Week of ${format(date, 'MMM d, yyyy')}`;
    case 'month':
      return format(date, 'MMMM yyyy');
  }
}
