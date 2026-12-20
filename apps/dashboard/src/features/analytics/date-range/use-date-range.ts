import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import { parseDateRange, resolveDateRange, setDateRangeParams } from './presets';
import { getPreviousRange } from './previous-range';
import type { DateRangeValue } from './types';

export function useDateRange() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dateRange = useMemo(() => parseDateRange(searchParams), [searchParams]);

  const resolvedDateRange = useMemo(() => resolveDateRange(dateRange), [dateRange]);

  const comparison = useMemo(() => {
    const now = new Date();

    now.setSeconds(0, 0);
    return getPreviousRange(dateRange.preset, resolvedDateRange, now);
  }, [dateRange.preset, resolvedDateRange]);

  const setDateRange = useCallback(
    (nextRange: DateRangeValue) => {
      const nextParams = setDateRangeParams(searchParams, nextRange);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  return {
    dateRange,
    resolvedDateRange,
    comparison,
    setDateRange,
  };
}
