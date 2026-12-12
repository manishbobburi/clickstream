import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { getAllowedGranularities, getDefaultGranularity } from '@click-stream/shared';
import { BROWSER_TIMEZONE } from '@/lib/utils';
import { useActiveProject } from '@/features/projects/hooks';
import {
  parseDashboardDateRange,
  setDashboardDateRange,
  resolveDashboardDateRange,
  getPreviousRange,
} from './date-range';
import { parseEventTrendInterval, setEventTrendInterval } from './event-trend';
import { parseTopPagesK, setTopPagesK } from './top-pages';
import { parseTopEvents, setTopEvents } from './top-events';
import {
  getOverview,
  getTimeseries,
  getEventTrend,
  getTopPages,
  getTopEvents,
  getBreakdown,
} from './api';
import { analyticsKeys } from './query-keys';
import type {
  DashboardDateRange,
  EventTrendInterval,
  TopPagesPreset,
  BreakdownDimensionPreset,
  Granularity,
  TimeseriesQuery,
} from './types';
import { parseDimension, setBreakdownDimension } from './breakdown';
import { buildSeries } from './timeseries';

export function useDashboardDateRange() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dateRange = useMemo(() => parseDashboardDateRange(searchParams), [searchParams]);

  const resolvedDateRange = useMemo(() => resolveDashboardDateRange(dateRange), [dateRange]);

  const comparison = useMemo(() => {
    const now = new Date();

    now.setSeconds(0, 0);
    return getPreviousRange(dateRange.preset, resolvedDateRange, now);
  }, [dateRange.preset, resolvedDateRange]);

  const setDateRange = useCallback(
    (nextRange: DashboardDateRange) => {
      const nextParams = setDashboardDateRange(searchParams, nextRange);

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

export function useOverview() {
  const { activeProjectId } = useActiveProject();
  const { comparison } = useDashboardDateRange();

  return useQuery({
    queryKey: analyticsKeys.overview(activeProjectId ?? '', comparison),
    queryFn: () => getOverview(activeProjectId!, comparison),
    enabled: Boolean(activeProjectId),
    staleTime: 60_000,
  });
}

export function useTimeseries(granularity: Granularity) {
  const { activeProjectId } = useActiveProject();
  const { resolvedDateRange } = useDashboardDateRange();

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

export function useChartGranularity() {
  const { resolvedDateRange } = useDashboardDateRange();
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

export function useEventTrend() {
  const { activeProjectId } = useActiveProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedDateRange } = useDashboardDateRange();

  const interval = useMemo(() => parseEventTrendInterval(searchParams), [searchParams]);

  const query = useMemo(
    () => ({
      ...resolvedDateRange,
      interval,
    }),
    [resolvedDateRange, interval]
  );

  const setInterval = useCallback(
    (nextInterval: EventTrendInterval) => {
      const nextParams = setEventTrendInterval(searchParams, nextInterval);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const queryResult = useQuery({
    queryKey: analyticsKeys.eventTrend(activeProjectId ?? '', query),
    queryFn: () => getEventTrend(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });

  return {
    ...queryResult,
    interval,
    setInterval,
  };
}

export function useTopPages() {
  const { activeProjectId } = useActiveProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedDateRange } = useDashboardDateRange();

  const k = useMemo(() => parseTopPagesK(searchParams), [searchParams]);

  const query = useMemo(
    () => ({
      ...resolvedDateRange,
      k,
    }),
    [resolvedDateRange, k]
  );

  const setK = useCallback(
    (nextK: TopPagesPreset) => {
      const nextParams = setTopPagesK(searchParams, nextK);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const queryResult = useQuery({
    queryKey: analyticsKeys.topPages(activeProjectId ?? '', query),
    queryFn: () => getTopPages(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });

  return {
    ...queryResult,
    k,
    setK,
  };
}

export function useTopEvents() {
  const { activeProjectId } = useActiveProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedDateRange } = useDashboardDateRange();

  const events_top = useMemo(() => parseTopEvents(searchParams), [searchParams]);

  const query = useMemo(
    () => ({
      ...resolvedDateRange,
      events_top,
    }),
    [resolvedDateRange, events_top]
  );

  const setTopEventsParams = useCallback(
    (nextTopEvents: TopPagesPreset) => {
      const nextParams = setTopEvents(searchParams, nextTopEvents);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const queryResult = useQuery({
    queryKey: analyticsKeys.topEvents(activeProjectId ?? '', query),
    queryFn: () => getTopEvents(activeProjectId!, query),
    enabled: Boolean(activeProjectId),
  });

  return {
    ...queryResult,
    events_top,
    setTopEventsParams,
  };
}

export function useBreakdown() {
  const { activeProjectId } = useActiveProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedDateRange } = useDashboardDateRange();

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
