import { differenceInCalendarDays, startOfMonth, subDays, subHours, subMonths } from 'date-fns';

import type { DateRangePreset, ResolvedDateRange } from './types';

export interface ComparisonRanges {
  current: ResolvedDateRange;
  previous: ResolvedDateRange;
  isPartial: boolean;
}

const minDate = (a: Date, b: Date) => (a.getTime() <= b.getTime() ? a : b);

export function getPreviousRange(
  preset: DateRangePreset,
  range: ResolvedDateRange,
  now: Date = new Date()
): ComparisonRanges {
  const { from, to } = range;

  const isPartial = to.getTime() > now.getTime();
  const currentTo = isPartial ? now : to;
  const elapsedMs = Math.max(currentTo.getTime() - from.getTime(), 0);

  let previousFrom: Date;

  switch (preset) {
    case 'last-24-hours':
      previousFrom = subHours(from, 24);
      break;

    case 'this-month':
    case 'last-month':
      previousFrom = startOfMonth(subMonths(from, 1));
      break;

    default: {
      const days = differenceInCalendarDays(to, from);
      previousFrom = subDays(from, days);
    }
  }

  const previousTo = isPartial ? minDate(new Date(previousFrom.getTime() + elapsedMs), from) : from;

  return {
    current: { from, to: currentTo },
    previous: { from: previousFrom, to: previousTo },
    isPartial,
  };
}
