import { Granularity } from '../types/index.js';
import { GRANULARITIES, GRANULARITY_MS, DAY, MAX_CHART_BUCKETS } from '../constants/index.js';

export const estimateBuckets = (from: Date, to: Date, g: Granularity) =>
  Math.ceil((to.getTime() - from.getTime()) / GRANULARITY_MS[g]);

export const isValidTimezone = (tz: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export function getDefaultGranularity(from: Date, to: Date): Granularity {
  const ms = to.getTime() - from.getTime();
  if (ms <= 2 * DAY) return 'hour';
  if (ms <= 31 * DAY) return 'day';
  if (ms <= 120 * DAY) return 'week';
  return 'month';
}

export function getAllowedGranularities(from: Date, to: Date): Granularity[] {
  return GRANULARITIES.filter((g) => {
    const n = estimateBuckets(from, to, g);
    return n >= 2 && n <= MAX_CHART_BUCKETS;
  });
}
