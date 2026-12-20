import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { getAllowedGranularities, getDefaultGranularity } from '@click-stream/shared';
import { BROWSER_TIMEZONE } from '@/lib/utils';
import { useActiveProject } from '@/features/projects/hooks';
import { useDateRange } from './date-range';
import {
  getOverview,
  getTimeseries,
  getTopPages,
  getTopEvents,
  getBreakdown,
  getEventsTimeseries,
} from './api';
import { analyticsKeys } from './query-keys';
import type {
  BreakdownDimensionPreset,
  Granularity,
  TimeseriesQuery,
  EventsTimeseriesQuery,
} from './types';
import { parseDimension, setBreakdownDimension } from './breakdown';
import { buildSeries, buildEventsSeries } from './timeseries';
import { useEventNameFilter } from '@/features/events/hooks';

export function useOverview() {
  const { activeProjectId } = useActiveProject();
  const { comparison } = useDateRange();

  return useQuery({
    queryKey: analyticsKeys.overview(activeProjectId ?? '', comparison),
    queryFn: () => getOverview(activeProjectId!, comparison),
    enabled: Boolean(activeProjectId),
    staleTime: 60_000,
  });
}

export function useTimeseries(granularity: Granularity) {
  const { activeProjectId } = useActiveProject();
  const { resolvedDateRange } = useDateRange();

  const query: TimeseriesQuery = {
    from: resolvedDateRange.from,
    to: resolvedDateRange.to,
    granularity,
    timezone: BROWSER_TIMEZONE,
  };

  return useQuery({
    queryKey: analyticsKeys.timeseries(activeProjectId ?? '', query),
    queryFn: async () => {
      const response = await getTimeseries(activeProjectId!, query);
      return buildSeries(response, query.from, query.to);
    },
    enabled: Boolean(activeProjectId),
    // placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useEventsTimeseries(granularity: Granularity) {
  const { activeProjectId } = useActiveProject();
  const { resolvedDateRange } = useDateRange();
  const { events } = useEventNameFilter();

  const query: EventsTimeseriesQuery = {
    from: resolvedDateRange.from,
    to: resolvedDateRange.to,
    granularity,
    timezone: BROWSER_TIMEZONE,
    events,
  };

  return useQuery({
    queryKey: analyticsKeys.eventsTimeseries(activeProjectId ?? '', query),
    queryFn: async () => {
      const response = await getEventsTimeseries(activeProjectId!, query);
      return buildEventsSeries(response, query.from, query.to);
    },
    enabled: Boolean(activeProjectId),
    staleTime: 60_000,
  });
}

export function useChartGranularity() {
  const { resolvedDateRange } = useDateRange();
  const { from, to } = resolvedDateRange;
  const [selected, setSelected] = useState<Granularity | null>(null);

  const fallback = useMemo(() => getDefaultGranularity(from, to), [from, to]);
  const options = useMemo(() => {
    const allowed = getAllowedGranularities(from, to);

    return allowed.includes(fallback) ? allowed : [fallback, ...allowed];
  }, [from, to, fallback]);

  const granularity = selected && options.includes(selected) ? selected : fallback;

  return { granularity, options, setGranularity: setSelected };
}

export function useTopPages() {
  const { activeProjectId } = useActiveProject();
  const { resolvedDateRange } = useDateRange();

  const query = { from: resolvedDateRange.from, to: resolvedDateRange.to };

  return useQuery({
    queryKey: analyticsKeys.topPages(activeProjectId ?? '', query),
    queryFn: () => getTopPages(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });
}

export function useTopEvents() {
  const { activeProjectId } = useActiveProject();
  const { resolvedDateRange } = useDateRange();

  const query = { from: resolvedDateRange.from, to: resolvedDateRange.to };

  return useQuery({
    queryKey: analyticsKeys.topEvents(activeProjectId ?? '', query),
    queryFn: () => getTopEvents(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });
}

export function useBreakdown() {
  const { activeProjectId } = useActiveProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedDateRange } = useDateRange();

  const dimension = useMemo(() => parseDimension(searchParams), [searchParams]);

  const query = useMemo(
    () => ({
      ...resolvedDateRange,
      dimension,
    }),
    [resolvedDateRange, dimension]
  );

  const setDimension = useCallback(
    (nextDimension: BreakdownDimensionPreset) => {
      const nextParams = setBreakdownDimension(searchParams, nextDimension);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const queryResult = useQuery({
    queryKey: analyticsKeys.breakdown(activeProjectId ?? '', query),
    queryFn: () => getBreakdown(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });

  return {
    ...queryResult,
    dimension,
    setDimension,
  };
}
