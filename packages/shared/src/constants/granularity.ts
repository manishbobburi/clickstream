import { Granularity } from '../types/index.js';

export const GRANULARITIES = ['hour', 'day', 'week', 'month'] as const;

export const HOUR = 3_600_000;

export const DAY = 24 * HOUR;

export const GRANULARITY_MS: Record<Granularity, number> = {
  hour: HOUR,
  day: DAY,
  week: 7 * DAY,
  month: 30 * DAY,
};

export const MAX_CHART_BUCKETS = 60;

export const MAX_SERVER_BUCKETS = 400;
