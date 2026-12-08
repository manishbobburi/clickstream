import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery, useMutation } from '@tanstack/react-query';

import { useActiveProject } from '@/features/projects/hooks';
import { getEvents, getEvent, exportEvents } from './api';
import { eventsKeys } from './query-keys';
import type { EventsPageSize, ExportEventsInput } from './types';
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

export function useEvents() {
  const { activeProjectId } = useActiveProject();
  const { page, limit, setLimitParam, setPageParam } = usePagination();

  const query = useMemo(
    () => ({
      page,
      limit,
      projectId: activeProjectId ?? '',
    }),
    [page, limit, activeProjectId]
  );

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
