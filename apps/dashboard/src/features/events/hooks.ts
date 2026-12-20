import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery, useMutation } from '@tanstack/react-query';

import { useDateRange } from '@/features/analytics/date-range';
import { useActiveProject } from '@/features/projects/hooks';
import { getEvents, getEvent, exportEvents } from './api';
import { eventsKeys } from './query-keys';
import type { EventsPageSize, EventsQuery, ExportEventsInput } from './types';
import { parseLimit, parsePage, setPage, setLimit } from './events';

function usePagination() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = useMemo(() => parsePage(searchParams), [searchParams]);
  const limit = useMemo(() => parseLimit(searchParams), [searchParams]);

  const setPageParam = useCallback(
    (nextPage: string) => {
      const nextParams = setPage(searchParams, nextPage);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const setLimitParam = useCallback(
    (nextLimit: EventsPageSize) => {
      const nextParams = setLimit(searchParams, nextLimit);

      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  return {
    page,
    limit,
    setPageParam,
    setLimitParam,
  };
}

const normalize = (names: string[]) =>
  [...new Set(names.map((n) => n.trim()).filter(Boolean))].sort();

export function useEventNameFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const events = useMemo(
    () => normalize((searchParams.get('events') ?? '').split(',')),
    [searchParams]
  );

  const setEvents = useCallback(
    (next: string[]) => {
      const params = new URLSearchParams(searchParams);
      const clean = normalize(next);
      if (clean.length) params.set('events', clean.join(','));
      else params.delete('events');
      setSearchParams(params);
    },
    [searchParams, setSearchParams]
  );

  return { events, setEvents };
}

export function useEvents() {
  const { activeProjectId } = useActiveProject();
  const { page, limit, setLimitParam, setPageParam } = usePagination();
  const { resolvedDateRange } = useDateRange();
  const { events } = useEventNameFilter();

  const query: EventsQuery = {
    from: resolvedDateRange.from,
    to: resolvedDateRange.to,
    page,
    limit,
    projectId: activeProjectId ?? '',
    event: events,
  };

  const queryResult = useQuery({
    queryKey: eventsKeys.list(activeProjectId ?? '', query),
    queryFn: () => {
      if (!activeProjectId) {
        throw new Error('Active project ID is required');
      }

      return getEvents(activeProjectId, query);
    },
    enabled: Boolean(activeProjectId),
    placeholderData: keepPreviousData,
  });

  return {
    ...queryResult,
    page,
    limit,
    setPageParam,
    setLimitParam,
  };
}

export function useEvent(eventId: string | null) {
  const { activeProjectId } = useActiveProject();

  return useQuery({
    queryKey: eventsKeys.detail(activeProjectId ?? '', eventId ?? ''),
    queryFn: () => getEvent(activeProjectId!, eventId!),
    enabled: Boolean(activeProjectId && eventId),
  });
}

export function useExportEvents() {
  const { activeProjectId } = useActiveProject();

  return useMutation({
    mutationFn: (input: ExportEventsInput) => {
      if (!activeProjectId) {
        return Promise.reject(new Error('No active project selected'));
      }
      return exportEvents(activeProjectId, input);
    },
  });
}
